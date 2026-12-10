-- MedFlow AI — Synthetic Demo Seed Data
-- IMPORTANT: 100% synthetic placeholder data only. No real PHI/PII, no diagnoses, no prescriptions.

INSERT INTO public.patients (
  synthetic_code, full_name, age, gender, phone, email, department, visit_reason, intake_status, coordination_stage, is_synthetic
)
VALUES
  ('SYN-1001', 'Aarav Nair', 42, 'Male', '(555) 014-2201', 'aarav.nair@synthetic-demo.org', 'General Intake', 'Annual wellness check-in & registration update', 'Verified', 'Ready for Desk', TRUE),
  ('SYN-1002', 'Elena Vance', 57, 'Female', '(555) 014-2202', 'elena.vance@synthetic-demo.org', 'Cardiology Coordination', 'Scheduled specialist referral packet check-in', 'Pending Review', 'Awaiting Staff Sign-off', TRUE),
  ('SYN-1003', 'Marcus Thorne', 34, 'Male', '(555) 014-2203', 'marcus.thorne@synthetic-demo.org', 'Orthopedics Desk', 'Post-visit administrative discharge paperwork', 'Verified', 'Follow-up Scheduled', TRUE),
  ('SYN-1004', 'Priya Kapoor', 29, 'Female', '(555) 014-2204', 'priya.kapoor@synthetic-demo.org', 'Outpatient Imaging', 'Imaging appointment check-in & consent verification', 'Pending Review', 'Awaiting Staff Sign-off', TRUE),
  ('SYN-1005', 'Daniel Cho', 63, 'Male', '(555) 014-2205', 'daniel.cho@synthetic-demo.org', 'Follow-Up Desk', 'Quarterly care coordination schedule review', 'Verified', 'Completed', TRUE),
  ('SYN-1006', 'Sofia Morales', 11, 'Female', '(555) 014-2206', 'morales.guardian@synthetic-demo.org', 'Pediatrics Desk', 'School immunization record filing & check-in', 'Verified', 'Ready for Desk', TRUE)
ON CONFLICT (synthetic_code) DO NOTHING;

-- Synthetic Appointments
INSERT INTO public.appointments (
  appointment_code, patient_id, department, coordinator_name, appointment_date, time_slot, visit_type, room, status
)
SELECT v.appointment_code, p.id, v.department, v.coordinator_name, v.appointment_date, v.time_slot, v.visit_type, v.room, v.status
FROM (
  VALUES
    ('APT-401', 'SYN-1002', 'Cardiology Coordination', 'Maya Chen (Care Coordinator)', DATE '2026-12-10', '09:30 AM', 'Referral Intake Review', 'Suite C-2', 'Confirmed'),
    ('APT-402', 'SYN-1004', 'Outpatient Imaging', 'Samuel Ortiz (Scheduling Specialist)', DATE '2026-12-10', '11:00 AM', 'Imaging Check-in & Consent', 'Imaging Desk B', 'Pending'),
    ('APT-403', 'SYN-1003', 'Orthopedics Desk', 'Raj Patel (Nurse Coordinator)', DATE '2026-12-11', '10:15 AM', '14-Day Administrative Follow-up', 'Ortho Bay 4', 'Confirmed'),
    ('APT-404', 'SYN-1001', 'General Intake', 'Lauren Brooks (Intake Lead)', DATE '2026-12-11', '02:00 PM', 'Annual Registration Renewal', 'Desk 1', 'Completed'),
    ('APT-405', 'SYN-1006', 'Pediatrics Desk', 'Lauren Brooks (Intake Lead)', DATE '2026-12-12', '01:30 PM', 'School Form Verification', 'Peds Bay 1', 'Rescheduled')
) AS v(appointment_code, synthetic_code, department, coordinator_name, appointment_date, time_slot, visit_type, room, status)
JOIN public.patients p ON p.synthetic_code = v.synthetic_code
ON CONFLICT (appointment_code) DO NOTHING;

-- Synthetic Queue Tokens
INSERT INTO public.queue_tokens (
  token_code, patient_id, department, priority, desk, estimated_wait_min, status
)
SELECT v.token_code, p.id, v.department, v.priority, v.desk, v.estimated_wait_min, v.status
FROM (
  VALUES
    ('A-101', 'SYN-1001', 'General Intake', 'Routine', 'Desk 1', 0, 'Completed'),
    ('C-204', 'SYN-1002', 'Cardiology Coordination', 'Priority', 'Coord Bay 2', 12, 'With Coordinator'),
    ('O-112', 'SYN-1003', 'Orthopedics Desk', 'Scheduled', 'Desk 4', 8, 'In Intake'),
    ('I-308', 'SYN-1004', 'Outpatient Imaging', 'Scheduled', 'Imaging Reception', 18, 'Waiting'),
    ('F-119', 'SYN-1005', 'Follow-Up Desk', 'Routine', 'Desk 3', 22, 'Waiting'),
    ('P-105', 'SYN-1006', 'Pediatrics Desk', 'Priority', 'Peds Bay 1', 6, 'In Intake')
) AS v(token_code, synthetic_code, department, priority, desk, estimated_wait_min, status)
JOIN public.patients p ON p.synthetic_code = v.synthetic_code
ON CONFLICT (token_code) DO NOTHING;

-- Synthetic Care Coordination & Document Organization Records
INSERT INTO public.care_coordination_records (
  record_code, patient_id, record_type, title, category, department, routing_suggestion, ai_organization_note, summary_bullets, follow_up_draft, staff_verified, verified_by, verified_at
)
SELECT v.record_code, p.id, v.record_type, v.title, v.category, v.department, v.routing_suggestion, v.ai_organization_note, v.summary_bullets::jsonb, v.follow_up_draft, v.staff_verified, v.verified_by, v.verified_at
FROM (
  VALUES
    (
      'DOC-901', 'SYN-1001', 'document_packet', 'Patient Intake Packet', 'Intake Form', 'General Intake',
      'General Intake • Desk 1',
      '3-page administrative registration form indexed. Emergency contact and insurance group ID extracted for desk review.',
      '["Indexed 3-page registration form", "Matched emergency contact and group ID"]',
      NULL, TRUE, 'Coordinator M. Chen', NOW()
    ),
    (
      'DOC-903', 'SYN-1002', 'document_packet', 'External Clinic Referral Letter', 'Referral Letter', 'Cardiology Coordination',
      'Cardiology Coordination • Priority Desk C-2',
      'Referral letter categorized under Cardiology Coordination. Referring clinic date and callback number highlighted for staff confirmation.',
      '["Categorized under Cardiology Coordination", "Callback number highlighted for staff review"]',
      NULL, FALSE, NULL, NULL
    ),
    (
      'AI-501', 'SYN-1002', 'coordination_brief', 'External Clinic Referral Letter Brief', 'Coordination Brief', 'Cardiology Coordination',
      'Route to Cardiology Coordination • Priority Desk C-2',
      'Administrative routing brief prepared for staff sign-off.',
      '["Extracted referring clinic contact and authorization reference ID (#REF-8841).", "Flagged missing signature on page 2 consent sheet.", "Recommended 15-minute administrative check-in slot."]',
      'Hello Elena (Synthetic), our Cardiology Coordination desk received your referral packet. Please bring page 2 for quick desk verification before your 09:30 AM check-in.',
      FALSE, NULL, NULL
    ),
    (
      'AI-503', 'SYN-1003', 'coordination_brief', 'Discharge Administrative Checklist Brief', 'Coordination Brief', 'Orthopedics Desk',
      'Route to Follow-Up Desk • 14-Day Scheduling Queue',
      'Checklist organized with 14-day outpatient scheduling window.',
      '["Indexed post-visit administrative checklist and equipment return slip.", "Identified 14-day outpatient coordination window for desk booking."]',
      'Hello Marcus (Synthetic), your Orthopedics Desk follow-up check-in is confirmed for Dec 11 at 10:15 AM in Ortho Bay 4.',
      TRUE, 'Nurse Coord. R. Patel', NOW()
    )
) AS v(record_code, synthetic_code, record_type, title, category, department, routing_suggestion, ai_organization_note, summary_bullets, follow_up_draft, staff_verified, verified_by, verified_at)
JOIN public.patients p ON p.synthetic_code = v.synthetic_code
ON CONFLICT (record_code) DO NOTHING;

-- Synthetic Follow-up Tasks
INSERT INTO public.follow_ups (
  follow_up_code, patient_id, department, due_date, channel, task_summary, assigned_to, status
)
SELECT v.follow_up_code, p.id, v.department, v.due_date, v.channel, v.task_summary, v.assigned_to, v.status
FROM (
  VALUES
    ('FU-301', 'SYN-1002', 'Cardiology Coordination', DATE '2026-12-10', 'Phone Call', 'Confirm referral packet signature & next coordination slot', 'Coordinator M. Chen', 'Pending'),
    ('FU-302', 'SYN-1003', 'Orthopedics Desk', DATE '2026-12-11', 'SMS Reminder', 'Send 14-day outpatient check-in scheduling reminder', 'Nurse Coord. R. Patel', 'Confirmed'),
    ('FU-303', 'SYN-1004', 'Outpatient Imaging', DATE '2026-12-09', 'Portal Check-in', 'Verify prep checklist acknowledgment prior to arrival', 'Imaging Desk', 'Pending'),
    ('FU-304', 'SYN-1005', 'Follow-Up Desk', DATE '2026-12-12', 'Phone Call', 'Confirm quarterly coordination calendar availability', 'Coordinator M. Chen', 'Completed'),
    ('FU-305', 'SYN-1006', 'Pediatrics Desk', DATE '2026-12-14', 'SMS Reminder', 'Notify guardian when stamped school record is ready for pickup', 'Coordinator L. Brooks', 'Rescheduled')
) AS v(follow_up_code, synthetic_code, department, due_date, channel, task_summary, assigned_to, status)
JOIN public.patients p ON p.synthetic_code = v.synthetic_code
ON CONFLICT (follow_up_code) DO NOTHING;
