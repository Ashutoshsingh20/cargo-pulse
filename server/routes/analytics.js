import express from 'express';
import db from '../database/db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', authenticate, (req, res) => {
  try {
    const { userId } = req.user;

    // Overall statistics
    const totalShipments = db.prepare('SELECT COUNT(*) as count FROM shipments WHERE user_id = ?').get(userId).count;

    const inTransit = db.prepare(`
      SELECT COUNT(*) as count FROM shipments 
      WHERE user_id = ? AND status IN ('in_transit', 'out_for_delivery')
    `).get(userId).count;

    const delivered = db.prepare(`
      SELECT COUNT(*) as count FROM shipments 
      WHERE user_id = ? AND status = 'delivered'
    `).get(userId).count;

    const delayed = db.prepare(`
      SELECT COUNT(*) as count FROM shipments 
      WHERE user_id = ? AND status = 'delayed'
    `).get(userId).count;

    // Average delivery time (for delivered shipments)
    const avgDeliveryResult = db.prepare(`
      SELECT AVG(actual_delivery - created_at) as avg_time
      FROM shipments
      WHERE user_id = ? AND actual_delivery IS NOT NULL
    `).get(userId);

    const avgDeliveryTimeHours = avgDeliveryResult.avg_time 
      ? (avgDeliveryResult.avg_time / (1000 * 60 * 60)).toFixed(1)
      : null;

    // On-time percentage
    const onTimeCount = db.prepare(`
      SELECT COUNT(*) as count FROM shipments
      WHERE user_id = ? 
      AND actual_delivery IS NOT NULL 
      AND actual_delivery <= estimated_delivery
    `).get(userId).count;

    const onTimePercentage = delivered > 0 
      ? ((onTimeCount / delivered) * 100).toFixed(1)
      : null;

    // Shipments by carrier
    const byCarrier = db.prepare(`
      SELECT carrier, COUNT(*) as count
      FROM shipments
      WHERE user_id = ?
      GROUP BY carrier
      ORDER BY count DESC
    `).all(userId);

    // Recent activity (last 7 days)
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const recentShipments = db.prepare(`
      SELECT DATE(created_at / 1000, 'unixepoch') as date, COUNT(*) as count
      FROM shipments
      WHERE user_id = ? AND created_at >= ?
      GROUP BY date
      ORDER BY date ASC
    `).all(userId, sevenDaysAgo);

    res.json({
      overview: {
        totalShipments,
        inTransit,
        delivered,
        delayed,
        avgDeliveryTimeHours,
        onTimePercentage
      },
      byCarrier,
      recentActivity: recentShipments
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get cost estimates (simplified model)
router.get('/costs', authenticate, (req, res) => {
  try {
    const { userId } = req.user;
    const { startDate, endDate } = req.query;

    let query = `
      SELECT 
        carrier,
        SUM(weight_kg) as total_weight,
        COUNT(*) as shipment_count,
        AVG(weight_kg) as avg_weight
      FROM shipments
      WHERE user_id = ?
    `;

    const params = [userId];

    if (startDate) {
      query += ' AND created_at >= ?';
      params.push(parseInt(startDate));
    }

    if (endDate) {
      query += ' AND created_at <= ?';
      params.push(parseInt(endDate));
    }

    query += ' GROUP BY carrier';

    const results = db.prepare(query).all(...params);

    // Simple cost estimation: $0.50 per kg + $10 base per shipment
    const costEstimates = results.map(r => ({
      carrier: r.carrier,
      shipmentCount: r.shipment_count,
      totalWeight: r.total_weight,
      estimatedCost: (r.total_weight * 0.5) + (r.shipment_count * 10)
    }));

    const totalEstimatedCost = costEstimates.reduce((sum, c) => sum + c.estimatedCost, 0);

    res.json({
      costEstimates,
      totalEstimatedCost: totalEstimatedCost.toFixed(2)
    });
  } catch (error) {
    console.error('Cost analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
