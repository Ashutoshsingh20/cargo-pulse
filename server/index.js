import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import authRoutes from './routes/auth.js';
import shipmentRoutes from './routes/shipments.js';
import analyticsRoutes from './routes/analytics.js';
import carrierRoutes from './routes/carriers.js';
import db from './database/db.js';
import { startTrackingSimulation } from './services/tracking-simulator.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/carriers', carrierRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'operational', timestamp: Date.now() });
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log(`✅ Client connected: ${socket.id}`);

  socket.on('subscribe_shipment', (shipmentId) => {
    socket.join(`shipment_${shipmentId}`);
    console.log(`Socket ${socket.id} subscribed to shipment ${shipmentId}`);
  });

  socket.on('unsubscribe_shipment', (shipmentId) => {
    socket.leave(`shipment_${shipmentId}`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Start real-time tracking simulation
startTrackingSimulation(io);

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Cargo Pulse server running on port ${PORT}`);
  console.log(`📡 WebSocket server active`);
});

export { io };
