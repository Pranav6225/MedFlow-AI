import dotenv from 'dotenv';

// Load environment variables from backend/.env into process.env
dotenv.config();

const rawSupabaseUrl = (process.env.SUPABASE_URL || '').trim();
const rawSupabaseServiceKey = (
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
).trim();

function normalizeSupabaseOrigin(inputUrl) {
  if (!inputUrl || inputUrl.includes('your-project-id')) return '';
  try {
    const parsed = new URL(inputUrl);
    if (parsed.protocol !== 'https:') return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

const normalizedSupabaseUrl = normalizeSupabaseOrigin(rawSupabaseUrl);
const hasRealSupabaseUrl = Boolean(normalizedSupabaseUrl);

const hasRealSupabaseKey =
  Boolean(rawSupabaseServiceKey) &&
  !rawSupabaseServiceKey.includes('your-supabase-service-role-key');

const rawGeminiApiKey = (process.env.GEMINI_API_KEY || '').trim();
const hasRealGeminiKey =
  Boolean(rawGeminiApiKey) &&
  !rawGeminiApiKey.includes('your-google-gemini-api-key');

/**
 * Centralized runtime configuration for the MedFlow AI backend.
 * Keeps environment defaults explicit without exposing sensitive credentials.
 */
export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  serviceName: 'medflow-ai-backend',
  supabase: {
    url: normalizedSupabaseUrl,
    serviceRoleKey: rawSupabaseServiceKey,
    isConfigured: hasRealSupabaseUrl && hasRealSupabaseKey,
  },
  pythonAi: {
    url: (process.env.PYTHON_AI_SERVICE_URL || 'http://localhost:8000')
      .trim()
      .replace(/\/+$/, ''),
  },
  gemini: {
    apiKey: rawGeminiApiKey,
    model: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
    isConfigured: hasRealGeminiKey,
  },
};
