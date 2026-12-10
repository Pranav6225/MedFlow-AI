import { buildHealthPayload } from '../services/healthService.js';

/**
 * GET /api/health
 * Confirms that the MedFlow AI Express backend is online and reports
 * live Supabase connectivity status without exposing secrets.
 */
export async function getHealthStatus(_req, res, next) {
  try {
    const payload = await buildHealthPayload();
    return res.status(200).json(payload);
  } catch (error) {
    return next(error);
  }
}
