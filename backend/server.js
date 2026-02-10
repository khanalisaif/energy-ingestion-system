import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import telemetryRoutes from './routes/telemetryRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

dotenv.config();

const app = express();

connectDB();

app.use(cors({
  origin: [
    "http://localhost:3000",
    "http://localhost:5173",
    "https://energy-ingestion-system-s2tp.vercel.app"

  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));
app.options("*", cors());

app.use(helmet());
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
  next();
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'Energy Ingestion Engine',
    version: '1.0.0'
  });
});

app.use('/api/v1/telemetry', telemetryRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'High-Scale Energy Ingestion Engine API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      telemetry: {
        ingest: 'POST /api/v1/telemetry/ingest',
        ingestBatch: 'POST /api/v1/telemetry/ingest/batch',
        metersCurrent: 'GET /api/v1/telemetry/meters/current',
        vehiclesCurrent: 'GET /api/v1/telemetry/vehicles/current',
        meterStatus: 'GET /api/v1/telemetry/meter/:meterId/current',
        vehicleStatus: 'GET /api/v1/telemetry/vehicle/:vehicleId/current'
      },
      analytics: {
        performance: 'GET /api/v1/analytics/performance/:vehicleId',
        fleet: 'GET /api/v1/analytics/fleet',
        trend: 'GET /api/v1/analytics/trend/:vehicleId?hours=24'
      }
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
