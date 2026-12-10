# Database (`database/`)

This folder holds Supabase PostgreSQL database assets for **MedFlow AI**:

- [migrations/001_initial_schema.sql](migrations/001_initial_schema.sql) — Core relational schema (`patients`, `appointments`, `queue_tokens`, `care_coordination_records`, `follow_ups`), foreign keys, `updated_at` triggers, indexes, and Row Level Security (`service_role` policies).
- [seed_synthetic.sql](seed_synthetic.sql) — Idempotent synthetic demo seed records (`SYN-1001`–`SYN-1006`).

## Setup Instructions (Supabase SQL Editor)

1. Open your Supabase project → **SQL Editor**.
2. Run `migrations/001_initial_schema.sql` first to create all tables, triggers, and RLS policies.
3. Run `seed_synthetic.sql` to populate synthetic demo records.
4. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` exclusively to `backend/.env` (never in `frontend/`).

> **Safety Rule:** Never commit real patient health information (PHI) or production credentials. Use synthetic data only.
