import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

/**
 * Server-side Supabase client initialized strictly from backend environment variables.
 * Remains null when placeholder or missing credentials are detected so the backend
 * never invents credentials or falsely reports an active database connection.
 */
export const supabase = env.supabase.isConfigured
  ? createClient(env.supabase.url, env.supabase.serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })
  : null;

/**
 * Reports safe, non-secret Supabase configuration status without running a network query.
 */
export function getSupabaseStatus() {
  if (!env.supabase.isConfigured || !supabase) {
    return {
      provider: 'supabase',
      configured: false,
      connected: false,
      status: 'not_configured',
      message:
        'Supabase credentials are not configured in backend/.env. Using placeholder/offline mode.',
    };
  }

  return {
    provider: 'supabase',
    configured: true,
    connected: false,
    status: 'configured_untested',
    message:
      'Supabase client initialized from backend/.env; live database query not yet verified.',
  };
}

/**
 * Classifies Supabase/PostgREST/network errors into safe, non-secret status payloads.
 */
function classifySupabaseError(error) {
  const code = String(error?.code || '');
  const message = String(error?.message || '');
  const status = Number(error?.status || error?.statusCode || 0);

  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    /does not exist|could not find the table/i.test(message)
  ) {
    return {
      provider: 'supabase',
      configured: true,
      connected: false,
      status: 'missing_table',
      checkedTable: 'patients',
      message:
        'Supabase reachable, but table "patients" was not found. Run database/migrations/001_initial_schema.sql.',
    };
  }

  if (code === '42501' || /permission denied/i.test(message)) {
    return {
      provider: 'supabase',
      configured: true,
      connected: false,
      status: 'permission_denied',
      checkedTable: 'patients',
      message:
        'Connected to Supabase project, but role "service_role" lacks table privileges (42501). Grant table access in Supabase SQL Editor.',
    };
  }

  if (
    status === 401 ||
    status === 403 ||
    /invalid api key|jwt|unauthorized/i.test(message)
  ) {
    return {
      provider: 'supabase',
      configured: true,
      connected: false,
      status: 'invalid_credentials',
      message:
        'Supabase authentication failed. Verify SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in backend/.env.',
    };
  }

  if (
    error?.name === 'AbortError' ||
    /abort|fetch failed|enotfound|econnrefused|etimedout|network/i.test(
      message
    )
  ) {
    return {
      provider: 'supabase',
      configured: true,
      connected: false,
      status: 'network_error',
      message:
        'Unable to reach Supabase over the network. Verify connectivity and SUPABASE_URL.',
    };
  }

  return {
    provider: 'supabase',
    configured: true,
    connected: false,
    status: 'error',
    message: 'Supabase connectivity check failed.',
  };
}

/**
 * Executes a lightweight live connectivity query against the "patients" table.
 * Reports connected: true only when the query succeeds. Never leaks secrets.
 */
export async function checkSupabaseConnection(timeoutMs = 4000) {
  if (!env.supabase.isConfigured || !supabase) {
    return getSupabaseStatus();
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const { error, count } = await supabase
      .from('patients')
      .select('id', { count: 'exact' })
      .limit(1)
      .abortSignal(controller.signal);

    if (error) {
      return classifySupabaseError(error);
    }

    return {
      provider: 'supabase',
      configured: true,
      connected: true,
      status: 'connected',
      checkedTable: 'patients',
      rowCount: typeof count === 'number' ? count : null,
      message: 'Supabase PostgreSQL connection verified.',
    };
  } catch (err) {
    return classifySupabaseError(err);
  } finally {
    clearTimeout(timeoutId);
  }
}
