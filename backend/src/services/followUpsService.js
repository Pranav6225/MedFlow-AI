import {
  requireSupabaseClient,
  throwMappedSupabaseError,
} from '../utils/supabaseHelpers.js';

/**
 * Lists synthetic patient follow-up tasks and outreach reminders.
 */
export async function listFollowUps({ department, status, channel } = {}) {
  const client = requireSupabaseClient();

  let query = client
    .from('follow_ups')
    .select(
      'id, follow_up_code, patient_id, department, due_date, channel, task_summary, assigned_to, status, created_at, updated_at, patients!inner(id, synthetic_code, full_name, is_synthetic)'
    )
    .eq('patients.is_synthetic', true)
    .order('due_date', { ascending: true });

  if (department) {
    query = query.eq('department', department);
  }
  if (status) {
    query = query.eq('status', status);
  }
  if (channel) {
    query = query.eq('channel', channel);
  }

  const { data, error } = await query;
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch follow-up tasks');
  }

  return data || [];
}
