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

const allowedOrigins = (env.corsOrigin || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

// Enable Cross-Origin Resource Sharing for the MedFlow AI frontend
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/.*\.vercel\.app$/.test(origin) ||
        origin === 'http://localhost:5173' ||
        origin === 'http://127.0.0.1:5173'
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Not allowed by CORS: ${origin}`));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));

app.use('/api', healthRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/coordination', coordinationRoutes);
app.use('/api/follow-ups', followUpsRoutes);
app.use('/api/intake', intakeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
