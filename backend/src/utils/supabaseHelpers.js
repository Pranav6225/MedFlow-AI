import { supabase } from '../config/supabaseClient.js';
import { ApiError } from './ApiError.js';

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Ensures the Supabase client is initialized before executing a database query.
 */
export function requireSupabaseClient() {
  if (!supabase) {
    throw new ApiError(
      503,
      'Database service is not configured. Check backend/.env.'
    );
  }
  return supabase;
}

/**
 * Converts Supabase / PostgREST errors into safe operational ApiError instances
 * without exposing credentials or internal connection strings.
 */
export function throwMappedSupabaseError(error, contextMessage) {
  const code = String(error?.code || '');
  const message = String(error?.message || '');
  const status = Number(error?.status || error?.statusCode || 0);

  if (code === 'PGRST116') {
    throw new ApiError(404, `${contextMessage}: record not found.`);
  }

  if (code === '22P02') {
    throw new ApiError(400, `${contextMessage}: invalid identifier format.`);
  }

  if (code === 'PGRST125') {
    throw new ApiError(
      502,
      `${contextMessage}: invalid Supabase base URL path configuration.`
    );
  }

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /does not exist|could not find the table/i.test(message)
  ) {
    throw new ApiError(
      500,
      `${contextMessage}: required database table is missing.`
    );
  }

  if (code === '42501' || /permission denied/i.test(message)) {
    throw new ApiError(
      403,
      `${contextMessage}: database role lacks table permissions (42501).`
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    /invalid api key|jwt|unauthorized/i.test(message)
  ) {
    throw new ApiError(
      502,
      `${contextMessage}: database authentication failed.`
    );
  }

  throw new ApiError(500, `${contextMessage}: unexpected database error.`);
}
