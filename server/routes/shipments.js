import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get all shipments for user
router.get('/', authenticate, (req, res) => {
  try {
    const { userId } = req.user;
    const { status, carrier, limit = 100 } = req.query;

    let query = 'SELECT * FROM shipments WHERE user_id = ?';
    const params = [userId];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (carrier) {
      query += ' AND carrier = ?';
      params.push(carrier);
    }

    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit));

    const shipments = db.prepare(query).all(...params);

    res.json({ shipments });
  } catch (error) {
    console.error('Fetch shipments error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get single shipment with tracking events
router.get('/:id', authenticate, (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;

    const shipment = db.prepare('SELECT * FROM shipments WHERE id = ? AND user_id = ?').get(id, userId);

    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    const events = db.prepare(`
      SELECT * FROM tracking_events 
      WHERE shipment_id = ? 
      ORDER BY timestamp ASC
    `).all(id);

    res.json({ shipment, events });
  } catch (error) {
    console.error('Fetch shipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create new shipment
router.post('/', authenticate, (req, res) => {
  try {
    const { userId } = req.user;
    const {
      trackingNumber,
      carrier,
      origin,
      destination,
      cargoType,
      weightKg,
      dimensions,
      temperatureSensitive,
      priorityLevel
    } = req.body;

    if (!trackingNumber || !carrier || !origin || !destination || !cargoType || !weightKg) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const shipmentId = uuidv4();
    const now = Date.now();
    const estimatedDelivery = now + (7 * 24 * 60 * 60 * 1000); // 7 days from now

    const stmt = db.prepare(`
      INSERT INTO shipments (
        id, user_id, tracking_number, carrier, origin, destination,
        status, current_location, estimated_delivery, cargo_type,
        weight_kg, dimensions_json, temperature_sensitive, priority_level,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      shipmentId,
      userId,
      trackingNumber,
      carrier,
      origin,
      destination,
      'pending',
      origin,
      estimatedDelivery,
      cargoType,
      weightKg,
      JSON.stringify(dimensions || {}),
      temperatureSensitive ? 1 : 0,
      priorityLevel || 'standard',
      now,
      now
    );

    // Create initial tracking event
    const eventStmt = db.prepare(`
      INSERT INTO tracking_events (id, shipment_id, timestamp, location, status_code, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    eventStmt.run(
      uuidv4(),
      shipmentId,
      now,
      origin,
      'CREATED',
      'Shipment created and awaiting pickup'
    );

    res.status(201).json({ shipmentId, message: 'Shipment created successfully' });
  } catch (error) {
    console.error('Create shipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update shipment status (internal use)
router.patch('/:id/status', authenticate, (req, res) => {
  try {
    const { userId } = req.user;
    const { id } = req.params;
    const { status, currentLocation } = req.body;

    const shipment = db.prepare('SELECT id FROM shipments WHERE id = ? AND user_id = ?').get(id, userId);

    if (!shipment) {
      return res.status(404).json({ error: 'Shipment not found' });
    }

    const stmt = db.prepare(`
      UPDATE shipments 
      SET status = ?, current_location = ?, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(status, currentLocation, Date.now(), id);

    res.json({ message: 'Shipment updated successfully' });
  } catch (error) {
    console.error('Update shipment error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
