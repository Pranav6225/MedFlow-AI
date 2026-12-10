import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import patientsRoutes from './routes/patientsRoutes.js';
import appointmentsRoutes from './routes/appointmentsRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import coordinationRoutes from './routes/coordinationRoutes.js';
import followUpsRoutes from './routes/followUpsRoutes.js';
import intakeRoutes from './routes/intakeRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Enable Cross-Origin Resource Sharing for the MedFlow AI frontend
app.use(
  cors({
    origin: env.corsOrigin,
    credentials: true,
  })
);

// Parse incoming JSON request payloads
app.use(express.json());

// Mount API routes
app.use('/api', healthRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/coordination', coordinationRoutes);
app.use('/api/follow-ups', followUpsRoutes);
app.use('/api/intake', intakeRoutes);

// 404 handler and centralized error-handling middleware (must be registered last)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
