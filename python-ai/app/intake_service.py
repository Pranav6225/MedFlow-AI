from google import genai
from google.genai import types

from app.config import GEMINI_API_KEY, GEMINI_MODEL, is_gemini_configured
from app.schemas import GeminiIntakeOutput, IntakeDraftResponse, PatientIntakeRequest

ALLOWED_DEPARTMENTS = (
    "General Intake",
    "Cardiology Coordination",
    "Orthopedics Desk",
    "Pediatrics Desk",
    "Outpatient Imaging",
    "Follow-Up Desk",
)

SYSTEM_INSTRUCTIONS = f"""
You are an administrative hospital care-coordination intake assistant for MedFlow AI.
Your job is ONLY to convert multilingual patient check-in input (English, Hindi, or Hinglish)
into a clean, structured, non-clinical administrative intake summary for hospital desk staff.

STRICT SAFETY RULES:
1. NEVER diagnose diseases, speculate on medical causes, or suggest clinical conditions.
2. NEVER prescribe, recommend, or mention medications, dosages, or treatments.
3. NEVER perform autonomous emergency triage or assign clinical urgency tiers.
   If the patient text mentions acute distress, chest pain, severe bleeding, or urgent danger,
   set staff_attention_note to:
   "Urgent wording detected in intake text — route immediately to authorized clinical intake staff for manual review; AI does not triage emergencies."
   Otherwise keep staff_attention_note as null.
4. Map suggested_department strictly to one of: {", ".join(ALLOWED_DEPARTMENTS)}.
5. Preserve factual administrative intent (registration, document drop-off, referral handoff,
   appointment check-in, follow-up scheduling) in plain English.
6. All outputs are unapproved drafts requiring authorized healthcare staff verification.
""".strip()


class GeminiNotConfiguredError(RuntimeError):
    """Raised when GEMINI_API_KEY is missing or still a placeholder."""


def summarize_patient_intake(payload: PatientIntakeRequest) -> IntakeDraftResponse:
    """Call Google Gemini to transform multilingual intake text into a structured draft."""
    if not is_gemini_configured():
        raise GeminiNotConfiguredError(
            "GEMINI_API_KEY is not configured in python-ai/.env."
        )

    client = genai.Client(api_key=GEMINI_API_KEY)

    user_prompt = (
        f"Preferred Language Selected: {payload.preferred_language}\n"
        f"Preferred Department: {payload.department_preference}\n"
        f"Synthetic Patient Age/Gender: {payload.age} / {payload.gender}\n"
        f"Original Patient Input:\n{payload.original_visit_reason}\n\n"
        "Convert this into a structured administrative intake draft in English."
    )

    response = client.models.generate_content(
        model=GEMINI_MODEL,
        contents=user_prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTIONS,
            response_mime_type="application/json",
            response_schema=GeminiIntakeOutput,
            temperature=0.2,
        ),
    )

    parsed = GeminiIntakeOutput.model_validate_json(response.text)

    department = (
        parsed.suggested_department
        if parsed.suggested_department in ALLOWED_DEPARTMENTS
        else payload.department_preference
        if payload.department_preference in ALLOWED_DEPARTMENTS
        else "General Intake"
    )

    return IntakeDraftResponse(
        original_visit_reason=payload.original_visit_reason,
        preferred_language=payload.preferred_language,
        detected_language=parsed.detected_language,
        english_summary=parsed.english_summary,
        administrative_category=parsed.administrative_category,
        suggested_department=department,
        routing_note=parsed.routing_note,
        key_points=parsed.key_points[:5],
        missing_info_prompts=parsed.missing_info_prompts[:4],
        staff_attention_note=parsed.staff_attention_note,
        model_used=GEMINI_MODEL,
    )
