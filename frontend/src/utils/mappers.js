function formatTimestamp(isoValue) {
  if (!isoValue) return '—';
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return String(isoValue);
  return parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Maps Supabase/Express patient rows into the UI shape while preserving dbId.
 */
export function mapPatientFromApi(row, coordinationRows = []) {
  const code = row.synthetic_code || row.id;
  const linkedDocs = coordinationRows
    .filter((rec) => rec.patient_id === row.id)
    .map((rec) => ({
      id: rec.record_code || rec.id,
      dbId: rec.id,
      title: rec.title,
      category: rec.category,
      uploadedAt: formatTimestamp(rec.created_at),
      aiOrganizationNote:
        rec.ai_organization_note ||
        (Array.isArray(rec.summary_bullets) ? rec.summary_bullets[0] : '') ||
        'Administrative record indexed for staff review.',
      staffVerified: Boolean(rec.staff_verified),
      verifiedBy: rec.verified_by || null,
    }));

  return {
    id: code,
    dbId: row.id,
    name: row.full_name,
    age: row.age,
    gender: row.gender,
    phone: row.phone,
    email: row.email || '',
    department: row.department,
    visitReason: row.visit_reason,
    registeredAt: formatTimestamp(row.registered_at),
    intakeStatus: row.intake_status,
    coordinationStage: row.coordination_stage,
    isSynthetic: Boolean(row.is_synthetic),
    documents: linkedDocs,
  };
}

/**
 * Maps Supabase/Express appointment rows into the AppointmentsPage table shape.
 */
export function mapAppointmentFromApi(row) {
  return {
    id: row.appointment_code || row.id,
    dbId: row.id,
    patientId: row.patients?.synthetic_code || row.patient_id,
    patientName: row.patients?.full_name || 'Synthetic Patient',
    department: row.department,
    coordinator: row.coordinator_name,
    date: row.appointment_date,
    timeSlot: row.time_slot,
    visitType: row.visit_type,
    room: row.room || 'Desk 1',
    status: row.status,
  };
}

/**
 * Maps Supabase/Express queue_tokens rows into the Queue table shape.
 */
export function mapQueueFromApi(row) {
  return {
    id: row.id,
    token: row.token_code,
    patientId: row.patients?.synthetic_code || row.patient_id,
    patientName: row.patients?.full_name || 'Synthetic Patient',
    department: row.department,
    priority: row.priority,
    desk: row.desk || 'Intake Desk',
    checkInTime: formatTimestamp(row.checked_in_at),
    estimatedWaitMin: row.estimated_wait_min,
    status: row.status,
  };
}

/**
 * Maps Supabase/Express care_coordination_records rows into AI Coordination UI shape.
 */
export function mapCoordinationFromApi(row) {
  const bullets = Array.isArray(row.summary_bullets)
    ? row.summary_bullets
    : [];

  return {
    id: row.record_code || row.id,
    dbId: row.id,
    recordType: row.record_type,
    patientId: row.patients?.synthetic_code || row.patient_id,
    patientName: row.patients?.full_name || 'Synthetic Patient',
    department: row.department || 'General Intake',
    generatedAt: formatTimestamp(row.created_at),
    packetType: row.title || row.category,
    routingSuggestion:
      row.routing_suggestion ||
      `Route to ${row.department || 'General Intake'}`,
    summaryBullets:
      bullets.length > 0
        ? bullets
        : [row.ai_organization_note || 'Administrative packet organized for staff review.'],
    followUpDraft:
      row.follow_up_draft ||
      row.ai_organization_note ||
      'Pending staff-approved outreach message.',
    staffApproved: Boolean(row.staff_verified),
    approvedBy: row.verified_by || null,
  };
}

/**
 * Maps Supabase/Express follow_ups rows into FollowUpManagementPage table shape.
 */
export function mapFollowUpFromApi(row) {
  return {
    id: row.follow_up_code || row.id,
    dbId: row.id,
    patientId: row.patients?.synthetic_code || row.patient_id,
    patientName: row.patients?.full_name || 'Synthetic Patient',
    department: row.department,
    dueDate: row.due_date,
    channel: row.channel,
    taskSummary: row.task_summary,
    assignedTo: row.assigned_to || 'Coordinator Desk',
    status: row.status,
  };
}
