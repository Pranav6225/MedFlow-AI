import {
  requireSupabaseClient,
  throwMappedSupabaseError,
} from '../utils/supabaseHelpers.js';

/**
 * Lists scheduled synthetic appointments with linked synthetic patient metadata.
 */
export async function listAppointments({ department, status, date } = {}) {
  const client = requireSupabaseClient();

  let query = client
    .from('appointments')
    .select(
      'id, appointment_code, patient_id, department, coordinator_name, appointment_date, time_slot, visit_type, room, status, created_at, updated_at, patients!inner(id, synthetic_code, full_name, is_synthetic)'
    )
    .eq('patients.is_synthetic', true)
    .order('appointment_date', { ascending: true })
    .order('time_slot', { ascending: true });

  if (department) {
    query = query.eq('department', department);
  }
  if (status) {
    query = query.eq('status', status);
  }
  if (date) {
    query = query.eq('appointment_date', date);
  }

  const { data, error } = await query;
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch appointments');
  }

  return data || [];
}
