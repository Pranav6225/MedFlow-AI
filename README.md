# MedFlow AI

AI-powered hospital patient care coordination platform designed to streamline patient registration, hospital queue management, medical document organization, and patient follow-ups.

> **Important Safety Notice**
> - MedFlow AI is an **administrative and care-coordination tool**, **not** a clinical diagnostic system.
> - AI features must **never** prescribe medications or independently diagnose diseases.
> - All AI-assisted document summaries, intake extractions, and follow-up drafts must be **reviewed and verified by authorized healthcare staff**.
> - Development and demonstrations must use **synthetic patient data only** (no real PHI/PII).

## Technology Stack

- **Frontend:** React.js + Vite + Tailwind CSS + Recharts
- **Backend API:** Node.js + Express.js
- **AI Microservice:** Python + FastAPI + Google Gemini API (`google-genai`)
- **Database:** Supabase PostgreSQL

## Project Structure

```text
MedFlow-AI/
├── frontend/    # React + Vite + Tailwind CSS + Recharts staff & patient-flow UI
├── backend/     # Node.js + Express API gateway, queue & follow-up workflows, Supabase client
├── python-ai/   # FastAPI + Gemini service for document organization & coordination summaries
├── database/    # Supabase PostgreSQL schemas, migrations, RLS policies, and synthetic seed data
├── docs/        # Architecture notes, API specs, safety guardrails, and demo guides
├── .gitignore
└── README.md
```

## Environment Setup

Each service maintains its own isolated environment and `.env.example` template.

### 1. Frontend (`frontend/`)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

### 2. Backend (`backend/`)

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### 3. Python AI Service (`python-ai/`)

```bash
cd python-ai
cp .env.example .env
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

## Current Status

Project scaffolding and isolated runtime environments are initialized. Application features (registration, queue engine, document organization, follow-up scheduler, and database schema) will be implemented in the next phases.
