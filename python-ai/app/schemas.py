from typing import Literal
from pydantic import BaseModel, Field

SupportedLanguage = Literal["English", "Hindi", "Hinglish"]


class PatientIntakeRequest(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    age: int = Field(..., ge=0, le=120)
    gender: str = Field(default="Prefer not to say", max_length=40)
    phone: str = Field(..., min_length=3, max_length=40)
    preferred_language: SupportedLanguage = "English"
    department_preference: str = Field(default="General Intake", max_length=80)
    original_visit_reason: str = Field(..., min_length=3, max_length=2000)


class GeminiIntakeOutput(BaseModel):
    detected_language: str
    english_summary: str
    administrative_category: str
    suggested_department: str
    routing_note: str
    key_points: list[str]
    missing_info_prompts: list[str]
    staff_attention_note: str | None = None


class IntakeDraftResponse(BaseModel):
    draft_status: Literal["unapproved_draft"] = "unapproved_draft"
    requires_staff_verification: bool = True
    is_synthetic: bool = True
    original_visit_reason: str
    preferred_language: SupportedLanguage
    detected_language: str
    english_summary: str
    administrative_category: str
    suggested_department: str
    routing_note: str
    key_points: list[str]
    missing_info_prompts: list[str]
    staff_attention_note: str | None = None
    safety_notice: str = (
        "Administrative intake draft only. Does not diagnose conditions, "
        "prescribe medication, or triage emergencies. Must be verified by authorized staff."
    )
    model_used: str
