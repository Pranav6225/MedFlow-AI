from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS, is_gemini_configured
from app.intake_service import GeminiNotConfiguredError, summarize_patient_intake
from app.schemas import IntakeDraftResponse, PatientIntakeRequest

app = FastAPI(
    title="MedFlow AI Service",
    description=(
        "Administrative care-coordination AI service. "
        "Does not diagnose conditions, prescribe medication, or triage emergencies. "
        "All generated summaries require verification by authorized healthcare staff."
    ),
    version="0.2.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check() -> dict[str, object]:
    """Return service health, Gemini config status, and safety notice."""
    return {
        "service": "medflow-ai-python",
        "status": "ok",
        "gemini_configured": is_gemini_configured(),
        "notice": "Coordination tool only. Synthetic patient data only.",
    }


@app.post("/api/intake/summarize", response_model=IntakeDraftResponse)
def create_intake_summary(payload: PatientIntakeRequest) -> IntakeDraftResponse:
    """Generate an unapproved multilingual administrative intake draft via Gemini."""
    try:
        return summarize_patient_intake(payload)
    except GeminiNotConfiguredError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=502,
            detail="Unable to generate intake draft from AI service.",
        ) from exc
