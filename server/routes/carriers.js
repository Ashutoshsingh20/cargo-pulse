import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../database/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get carrier performance metrics
router.get('/performance', authenticate, (req, res) => {
  try {
    const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);

    const performance = db.prepare(`
      SELECT 
        carrier,
        COUNT(*) as total_shipments,
        SUM(CASE WHEN actual_delivery <= estimated_delivery THEN 1 ELSE 0 END) as on_time_deliveries,
        AVG(CASE 
          WHEN actual_delivery > estimated_delivery 
          THEN (actual_delivery - estimated_delivery) / (1000 * 60 * 60)
          ELSE 0 
        END) as avg_delay_hours
      FROM shipments
      WHERE actual_delivery IS NOT NULL AND created_at >= ?
      GROUP BY carrier
    `).all(thirtyDaysAgo);

    const metrics = performance.map(p => {
      const reliabilityScore = p.total_shipments > 0 
        ? ((p.on_time_deliveries / p.total_shipments) * 100).toFixed(1)
        : 0;

      return {
        carrier: p.carrier,
        totalShipments: p.total_shipments,
        onTimeDeliveries: p.on_time_deliveries,
        avgDelayHours: parseFloat(p.avg_delay_hours.toFixed(2)),
        reliabilityScore: parseFloat(reliabilityScore)
      };
    });

    res.json({ carriers: metrics });
  } catch (error) {
    console.error('Carrier performance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get supported carriers
router.get('/list', (req, res) => {
  const carriers = [
    { code: 'FEDEX', name: 'FedEx', regions: ['North America', 'Europe', 'Asia'] },
    { code: 'UPS', name: 'UPS', regions: ['Global'] },
    { code: 'DHL', name: 'DHL Express', regions: ['Global'] },
    { code: 'MAERSK', name: 'Maersk Line', regions: ['Maritime Global'] },
    { code: 'CMA_CGM', name: 'CMA CGM', regions: ['Maritime Global'] },
    { code: 'USPS', name: 'USPS', regions: ['United States'] },
    { code: 'CANADA_POST', name: 'Canada Post', regions: ['Canada'] }
  ];

  res.json({ carriers });
});

export default router;
