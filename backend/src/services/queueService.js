import {
  requireSupabaseClient,
  throwMappedSupabaseError,
} from '../utils/supabaseHelpers.js';

/**
 * Lists synthetic patient queue tokens with linked synthetic patient metadata.
 */
export async function listQueueTokens({ department, status, priority } = {}) {
  const client = requireSupabaseClient();

  let query = client
    .from('queue_tokens')
    .select(
      'id, token_code, patient_id, department, priority, desk, estimated_wait_min, status, checked_in_at, created_at, updated_at, patients!inner(id, synthetic_code, full_name, is_synthetic)'
    )
    .eq('patients.is_synthetic', true)
    .order('checked_in_at', { ascending: false });

  if (department) {
    query = query.eq('department', department);
  }
  if (status) {
    query = query.eq('status', status);
  }
  if (priority) {
    query = query.eq('priority', priority);
  }

  const { data, error } = await query;
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch queue tokens');
  }

  return data || [];
}
