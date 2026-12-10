import {
  requireSupabaseClient,
  throwMappedSupabaseError,
  UUID_REGEX,
} from '../utils/supabaseHelpers.js';

/**
 * Lists non-diagnostic administrative care coordination records and document packets.
 */
export async function listCoordinationRecords({
  patientId,
  recordType,
  staffVerified,
} = {}) {
  const client = requireSupabaseClient();

  let query = client
    .from('care_coordination_records')
    .select(
      'id, record_code, patient_id, record_type, title, category, department, routing_suggestion, ai_organization_note, summary_bullets, follow_up_draft, staff_verified, verified_by, verified_at, created_at, updated_at, patients!inner(id, synthetic_code, full_name, is_synthetic)'
    )
    .eq('patients.is_synthetic', true)
    .order('created_at', { ascending: false });

  if (patientId) {
    query = UUID_REGEX.test(patientId)
      ? query.eq('patient_id', patientId)
      : query.eq('patients.synthetic_code', patientId);
  }
  if (recordType) {
    query = query.eq('record_type', recordType);
  }
  if (staffVerified === 'true' || staffVerified === 'false') {
    query = query.eq('staff_verified', staffVerified === 'true');
  }

  const { data, error } = await query;
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch care coordination records');
  }

  return data || [];
}
