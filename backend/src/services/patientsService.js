import { ApiError } from '../utils/ApiError.js';
import {
  requireSupabaseClient,
  throwMappedSupabaseError,
  UUID_REGEX,
} from '../utils/supabaseHelpers.js';

const PATIENT_COLUMNS =
  'id, synthetic_code, full_name, age, gender, phone, email, department, visit_reason, intake_status, coordination_stage, is_synthetic, registered_at, created_at, updated_at';

/**
 * Lists synthetic demo patients ordered by synthetic_code.
 */
export async function listPatients({ department, intakeStatus } = {}) {
  const client = requireSupabaseClient();

  let query = client
    .from('patients')
    .select(PATIENT_COLUMNS)
    .eq('is_synthetic', true)
    .order('synthetic_code', { ascending: true });

  if (department) {
    query = query.eq('department', department);
  }
  if (intakeStatus) {
    query = query.eq('intake_status', intakeStatus);
  }

  const { data, error } = await query;
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch synthetic patients');
  }

  return data || [];
}

/**
 * Retrieves one synthetic patient by UUID id or synthetic_code (e.g. SYN-1001),
 * along with linked administrative coordination records, appointments, queue tokens, and follow-ups.
 */
export async function getPatientById(identifier) {
  const cleanId = String(identifier || '').trim();
  if (!cleanId) {
    throw new ApiError(400, 'Patient identifier is required.');
  }

  const client = requireSupabaseClient();
  const isUuid = UUID_REGEX.test(cleanId);

  let query = client
    .from('patients')
    .select(PATIENT_COLUMNS)
    .eq('is_synthetic', true);

  query = isUuid ? query.eq('id', cleanId) : query.eq('synthetic_code', cleanId);

  const { data: patient, error } = await query.maybeSingle();
  if (error) {
    throwMappedSupabaseError(error, 'Failed to fetch synthetic patient');
  }

  if (!patient) {
    throw new ApiError(404, `Synthetic patient "${cleanId}" not found.`);
  }

  const [appointmentsRes, queueRes, coordinationRes, followUpsRes] =
    await Promise.all([
      client
        .from('appointments')
        .select(
          'id, appointment_code, department, coordinator_name, appointment_date, time_slot, visit_type, room, status, created_at, updated_at'
        )
        .eq('patient_id', patient.id)
        .order('appointment_date', { ascending: true }),
      client
        .from('queue_tokens')
        .select(
          'id, token_code, department, priority, desk, estimated_wait_min, status, checked_in_at, created_at, updated_at'
        )
        .eq('patient_id', patient.id)
        .order('checked_in_at', { ascending: false }),
      client
        .from('care_coordination_records')
        .select(
          'id, record_code, record_type, title, category, department, routing_suggestion, ai_organization_note, summary_bullets, follow_up_draft, staff_verified, verified_by, verified_at, created_at, updated_at'
        )
        .eq('patient_id', patient.id)
        .order('created_at', { ascending: false }),
      client
        .from('follow_ups')
        .select(
          'id, follow_up_code, department, due_date, channel, task_summary, assigned_to, status, created_at, updated_at'
        )
        .eq('patient_id', patient.id)
        .order('due_date', { ascending: true }),
    ]);

  if (appointmentsRes.error) {
    throwMappedSupabaseError(
      appointmentsRes.error,
      'Failed to load patient appointments'
    );
  }
  if (queueRes.error) {
    throwMappedSupabaseError(
      queueRes.error,
      'Failed to load patient queue tokens'
    );
  }
  if (coordinationRes.error) {
    throwMappedSupabaseError(
      coordinationRes.error,
      'Failed to load patient coordination records'
    );
  }
  if (followUpsRes.error) {
    throwMappedSupabaseError(
      followUpsRes.error,
      'Failed to load patient follow-ups'
    );
  }

  return {
    ...patient,
    appointments: appointmentsRes.data || [],
    queue_tokens: queueRes.data || [],
    care_coordination_records: coordinationRes.data || [],
    follow_ups: followUpsRes.data || [],
  };
}
