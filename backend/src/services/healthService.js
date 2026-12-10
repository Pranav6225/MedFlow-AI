import { env } from '../config/env.js';
import { checkSupabaseConnection } from '../config/supabaseClient.js';

/**
 * Builds the service health payload for monitoring and readiness checks.
 * Note: MedFlow AI is strictly a coordination platform using synthetic data only.
 */
export async function buildHealthPayload() {
  const database = await checkSupabaseConnection();

  return {
    success: true,
    service: env.serviceName,
    status: 'running',
    message: 'MedFlow AI backend is running.',
    environment: env.nodeEnv,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
    database,
    safetyNotice:
      'Hospital care coordination tool only — not for diagnosis or treatment decisions. Synthetic demo data only.',
  };
}
