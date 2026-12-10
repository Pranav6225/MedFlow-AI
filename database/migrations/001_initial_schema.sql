-- MedFlow AI — Initial PostgreSQL Schema (Supabase Compatible)
-- Purpose: Hospital patient care coordination (registration, queue tokens,
-- appointment scheduling, non-diagnostic document/coordination records, and follow-ups).
-- Safety: Synthetic demo data only. Not a diagnostic or prescribing system.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Shared trigger function to maintain updated_at timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- 1. Synthetic Demo Patients
CREATE TABLE IF NOT EXISTS public.patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  synthetic_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age >= 0 AND age <= 120),
  gender TEXT NOT NULL DEFAULT 'Prefer not to say',
  phone TEXT NOT NULL,
  email TEXT,
  department TEXT NOT NULL,
  visit_reason TEXT NOT NULL,
  intake_status TEXT NOT NULL DEFAULT 'Pending Review'
    CHECK (intake_status IN ('Pending Review', 'Verified')),
  coordination_stage TEXT NOT NULL DEFAULT 'Awaiting Staff Sign-off'
    CHECK (coordination_stage IN ('Awaiting Staff Sign-off', 'Ready for Desk', 'Follow-up Scheduled', 'Completed')),
  is_synthetic BOOLEAN NOT NULL DEFAULT TRUE CHECK (is_synthetic = TRUE),
  registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Appointment Scheduling
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_code TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  department TEXT NOT NULL,
  coordinator_name TEXT NOT NULL,
  appointment_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  visit_type TEXT NOT NULL,
  room TEXT,
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Confirmed', 'Pending', 'Completed', 'Rescheduled', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Hospital Queue Tokens
CREATE TABLE IF NOT EXISTS public.queue_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_code TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  department TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Routine'
    CHECK (priority IN ('Routine', 'Scheduled', 'Priority')),
  desk TEXT,
  estimated_wait_min INTEGER NOT NULL DEFAULT 15 CHECK (estimated_wait_min >= 0),
  status TEXT NOT NULL DEFAULT 'Waiting'
    CHECK (status IN ('Waiting', 'In Intake', 'With Coordinator', 'Completed')),
  checked_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Care Coordination & Document Organization Records (Non-Diagnostic)
CREATE TABLE IF NOT EXISTS public.care_coordination_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  record_code TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  record_type TEXT NOT NULL
    CHECK (record_type IN ('document_packet', 'coordination_brief')),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  department TEXT,
  routing_suggestion TEXT,
  ai_organization_note TEXT,
  summary_bullets JSONB NOT NULL DEFAULT '[]'::jsonb,
  follow_up_draft TEXT,
  staff_verified BOOLEAN NOT NULL DEFAULT FALSE,
  verified_by TEXT,
  verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Follow-up Tasks & Outreach Reminders
CREATE TABLE IF NOT EXISTS public.follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  follow_up_code TEXT NOT NULL UNIQUE,
  patient_id UUID NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  department TEXT NOT NULL,
  due_date DATE NOT NULL,
  channel TEXT NOT NULL
    CHECK (channel IN ('Phone Call', 'SMS Reminder', 'Portal Check-in')),
  task_summary TEXT NOT NULL,
  assigned_to TEXT,
  status TEXT NOT NULL DEFAULT 'Pending'
    CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Rescheduled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common operational queries
CREATE INDEX IF NOT EXISTS idx_patients_department ON public.patients(department);
CREATE INDEX IF NOT EXISTS idx_patients_intake_status ON public.patients(intake_status);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON public.appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date_status ON public.appointments(appointment_date, status);
CREATE INDEX IF NOT EXISTS idx_queue_tokens_patient_id ON public.queue_tokens(patient_id);
CREATE INDEX IF NOT EXISTS idx_queue_tokens_dept_status ON public.queue_tokens(department, status);
CREATE INDEX IF NOT EXISTS idx_coordination_patient_id ON public.care_coordination_records(patient_id);
CREATE INDEX IF NOT EXISTS idx_coordination_verified ON public.care_coordination_records(staff_verified);
CREATE INDEX IF NOT EXISTS idx_follow_ups_patient_id ON public.follow_ups(patient_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_due_status ON public.follow_ups(due_date, status);

-- Updated_at triggers
DROP TRIGGER IF EXISTS trg_patients_updated_at ON public.patients;
CREATE TRIGGER trg_patients_updated_at
  BEFORE UPDATE ON public.patients
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_appointments_updated_at ON public.appointments;
CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_queue_tokens_updated_at ON public.queue_tokens;
CREATE TRIGGER trg_queue_tokens_updated_at
  BEFORE UPDATE ON public.queue_tokens
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_coordination_records_updated_at ON public.care_coordination_records;
CREATE TRIGGER trg_coordination_records_updated_at
  BEFORE UPDATE ON public.care_coordination_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_follow_ups_updated_at ON public.follow_ups;
CREATE TRIGGER trg_follow_ups_updated_at
  BEFORE UPDATE ON public.follow_ups
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row Level Security (RLS)
-- Blocks direct anonymous client access; backend connects with server-side service_role key only.
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.queue_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.care_coordination_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS service_role_all_patients ON public.patients;
CREATE POLICY service_role_all_patients ON public.patients
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS service_role_all_appointments ON public.appointments;
CREATE POLICY service_role_all_appointments ON public.appointments
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS service_role_all_queue_tokens ON public.queue_tokens;
CREATE POLICY service_role_all_queue_tokens ON public.queue_tokens
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS service_role_all_coordination_records ON public.care_coordination_records;
CREATE POLICY service_role_all_coordination_records ON public.care_coordination_records
  FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS service_role_all_follow_ups ON public.follow_ups;
CREATE POLICY service_role_all_follow_ups ON public.follow_ups
  FOR ALL TO service_role USING (true) WITH CHECK (true);
