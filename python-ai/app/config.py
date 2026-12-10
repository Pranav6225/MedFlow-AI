import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

GEMINI_API_KEY = (os.getenv("GEMINI_API_KEY") or "").strip()
GEMINI_MODEL = (os.getenv("GEMINI_MODEL") or "gemini-2.5-flash").strip()
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in (
        os.getenv("ALLOWED_ORIGINS") or "http://localhost:5173,http://localhost:5000"
    ).split(",")
    if origin.strip()
]


def is_gemini_configured() -> bool:
    """Return True only when a non-placeholder Gemini API key is configured."""
    return bool(GEMINI_API_KEY) and "your-google-gemini-api-key" not in GEMINI_API_KEY
