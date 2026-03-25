import { v4 as uuidv4 } from 'uuid';
import db from '../database/db.js';

const STATUSES = [
  { code: 'pending', label: 'Pending Pickup' },
  { code: 'picked_up', label: 'Picked Up' },
  { code: 'in_transit', label: 'In Transit' },
  { code: 'customs', label: 'Customs Clearance' },
  { code: 'out_for_delivery', label: 'Out for Delivery' },
  { code: 'delivered', label: 'Delivered' }
];

const LOCATIONS = [
  'Los Angeles Distribution Center',
  'Chicago Hub',
  'New York Port Terminal',
  'Dallas Sorting Facility',
  'Miami International Gateway',
  'Seattle Processing Center',
  'Houston Freight Terminal',
  'Memphis Super Hub',
  'Atlanta Regional Center',
  'Denver Mountain Depot'
];

let simulationInterval;

export const startTrackingSimulation = (io) => {
  console.log('🔄 Starting real-time tracking simulation...');

  simulationInterval = setInterval(() => {
    try {
      // Get shipments that are not delivered
      const activeShipments = db.prepare(`
        SELECT * FROM shipments 
        WHERE status NOT IN ('delivered', 'cancelled')
        LIMIT 10
      `).all();

      activeShipments.forEach(shipment => {
        // Random chance to update (30% per cycle)
        if (Math.random() < 0.3) {
          updateShipmentTracking(shipment, io);
        }
      });
    } catch (error) {
      console.error('Simulation error:', error);
    }
  }, 15000); // Update every 15 seconds
};

const updateShipmentTracking = (shipment, io) => {
  const currentStatusIndex = STATUSES.findIndex(s => s.code === shipment.status);
  
  // Don't update if already delivered
  if (currentStatusIndex >= STATUSES.length - 1) return;

  // Move to next status (with some randomness)
  let nextStatusIndex = currentStatusIndex + 1;
  
  // Occasionally skip a status for variety
  if (Math.random() < 0.2 && nextStatusIndex < STATUSES.length - 1) {
    nextStatusIndex += 1;
  }

  const nextStatus = STATUSES[nextStatusIndex];
  const newLocation = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
  const now = Date.now();

  // Update shipment
  const updateStmt = db.prepare(`
    UPDATE shipments 
    SET status = ?, current_location = ?, updated_at = ?, actual_delivery = ?
    WHERE id = ?
  `);

  const actualDelivery = nextStatus.code === 'delivered' ? now : null;
  updateStmt.run(nextStatus.code, newLocation, now, actualDelivery, shipment.id);

  // Create tracking event
  const eventStmt = db.prepare(`
    INSERT INTO tracking_events (id, shipment_id, timestamp, location, status_code, description, latitude, longitude)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const latitude = 30 + Math.random() * 20; // Rough US latitude range
  const longitude = -120 + Math.random() * 40; // Rough US longitude range

  const description = generateEventDescription(nextStatus.code, newLocation);

  eventStmt.run(
    uuidv4(),
    shipment.id,
    now,
    newLocation,
    nextStatus.code.toUpperCase(),
    description,
    latitude,
    longitude
  );

  // Emit real-time update via WebSocket
  io.to(`shipment_${shipment.id}`).emit('tracking_update', {
    shipmentId: shipment.id,
    status: nextStatus.code,
    statusLabel: nextStatus.label,
    location: newLocation,
    timestamp: now,
    description,
    coordinates: { latitude, longitude }
  });

  console.log(`📦 Updated ${shipment.tracking_number}: ${nextStatus.label} at ${newLocation}`);
};

const generateEventDescription = (statusCode, location) => {
  const descriptions = {
    pending: `Shipment registered and awaiting carrier pickup`,
    picked_up: `Package picked up by carrier from origin facility`,
    in_transit: `Shipment in transit through ${location}`,
    customs: `Package undergoing customs inspection at ${location}`,
    out_for_delivery: `Out for delivery from ${location}`,
    delivered: `Successfully delivered at destination`
  };

  return descriptions[statusCode] || `Status updated at ${location}`;
};

export const stopTrackingSimulation = () => {
  if (simulationInterval) {
    clearInterval(simulationInterval);
    console.log('⏸️  Tracking simulation stopped');
  }
};
