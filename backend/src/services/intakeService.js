import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import {
  requireSupabaseClient,
  throwMappedSupabaseError,
} from '../utils/supabaseHelpers.js';

const ALLOWED_LANGUAGES = new Set(['English', 'Hindi', 'Hinglish']);
const ALLOWED_DEPARTMENTS = new Set([
  'General Intake',
  'Cardiology Coordination',
  'Orthopedics Desk',
  'Pediatrics Desk',
  'Outpatient Imaging',
  'Follow-Up Desk',
]);

const SAFETY_SYSTEM_PROMPT = `
You are an administrative hospital care-coordination intake assistant for MedFlow AI.
Convert multilingual patient check-in input (English, Hindi, or Hinglish) into a structured, non-clinical administrative intake summary in English.

STRICT SAFETY RULES:
1. NEVER diagnose diseases, speculate on clinical causes, or name medical conditions as conclusions.
2. NEVER prescribe, recommend, or mention medications, dosages, or treatments.
3. NEVER perform autonomous emergency triage. If urgent/distress wording appears in the input, set staff_attention_note to:
   "Urgent wording detected in intake text — route immediately to authorized clinical intake staff for manual review; AI does not triage emergencies."
   Otherwise set staff_attention_note to null.
4. Set suggested_department strictly to one of: ${Array.from(ALLOWED_DEPARTMENTS).join(', ')}.
5. Return ONLY valid JSON with keys:
   detected_language, english_summary, administrative_category, suggested_department, routing_note, key_points (array of strings), missing_info_prompts (array of strings), staff_attention_note (string or null).
`.trim();

function validateIntakeInput(payload) {
  const fullName = String(payload?.fullName || '').trim();
  const age = Number(payload?.age);
  const gender = String(payload?.gender || 'Prefer not to say').trim();
  const phone = String(payload?.phone || '').trim();
  const email = String(payload?.email || '').trim();
  const preferredLanguage = String(payload?.preferredLanguage || 'English').trim();
  const departmentPreference = String(
    payload?.departmentPreference || 'General Intake'
  ).trim();
  const originalVisitReason = String(payload?.originalVisitReason || '').trim();

  if (!fullName) {
    throw new ApiError(400, 'Synthetic patient name is required.');
  }
  if (!Number.isInteger(age) || age < 0 || age > 120) {
    throw new ApiError(400, 'Valid synthetic age (0–120) is required.');
  }
  if (!phone) {
    throw new ApiError(400, 'Synthetic phone number is required.');
  }
  if (!ALLOWED_LANGUAGES.has(preferredLanguage)) {
    throw new ApiError(
      400,
      'Preferred language must be English, Hindi, or Hinglish.'
    );
  }
  if (originalVisitReason.length < 3) {
    throw new ApiError(
      400,
      'Please enter the administrative visit reason (at least 3 characters).'
    );
  }

  return {
    fullName,
    age,
    gender,
    phone,
    email,
    preferredLanguage,
    departmentPreference: ALLOWED_DEPARTMENTS.has(departmentPreference)
      ? departmentPreference
      : 'General Intake',
    originalVisitReason,
  };
}

function normalizeAiDraft(raw, validated) {
  const suggestedDept = ALLOWED_DEPARTMENTS.has(raw?.suggested_department)
    ? raw.suggested_department
    : validated.departmentPreference;

  return {
    draftStatus: 'unapproved_draft',
    requiresStaffVerification: true,
    isSynthetic: true,
    originalVisitReason: validated.originalVisitReason,
    preferredLanguage: validated.preferredLanguage,
    detectedLanguage: String(
      raw?.detected_language || validated.preferredLanguage
    ),
    englishSummary: String(
      raw?.english_summary || validated.originalVisitReason
    ),
    administrativeCategory: String(
      raw?.administrative_category || 'General Desk Coordination'
    ),
    suggestedDepartment: suggestedDept,
    routingNote: String(
      raw?.routing_note || `Route to ${suggestedDept} for staff verification.`
    ),
    keyPoints: Array.isArray(raw?.key_points)
      ? raw.key_points.map(String).slice(0, 5)
      : [],
    missingInfoPrompts: Array.isArray(raw?.missing_info_prompts)
      ? raw.missing_info_prompts.map(String).slice(0, 4)
      : [],
    staffAttentionNote: raw?.staff_attention_note
      ? String(raw.staff_attention_note)
      : null,
    safetyNotice:
      'Administrative intake draft only. Does not diagnose conditions, prescribe medication, or triage emergencies. Must be verified by authorized staff.',
    modelUsed: String(raw?.model_used || env.gemini.model),
  };
}

async function callPythonAiService(validated) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(`${env.pythonAi.url}/api/intake/summarize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        full_name: validated.fullName,
        age: validated.age,
        gender: validated.gender,
        phone: validated.phone,
        preferred_language: validated.preferredLanguage,
        department_preference: validated.departmentPreference,
        original_visit_reason: validated.originalVisitReason,
      }),
      signal: controller.signal,
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(
        response.status === 503 ? 503 : 502,
        body?.detail || 'Python AI service failed to summarize intake.'
      );
    }

    return normalizeAiDraft(body, validated);
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') {
      throw new ApiError(504, 'Python AI service timed out.');
    }
    throw new ApiError(503, 'Python AI service is not reachable.');
  } finally {
    clearTimeout(timeoutId);
  }
}

async function callGeminiDirect(validated) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    env.gemini.model
  )}:generateContent?key=${encodeURIComponent(env.gemini.apiKey)}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SAFETY_SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Preferred Language: ${validated.preferredLanguage}\nPreferred Department: ${validated.departmentPreference}\nAge/Gender: ${validated.age} / ${validated.gender}\nOriginal Patient Input:\n${validated.originalVisitReason}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
      signal: controller.signal,
    });

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(
        502,
        payload?.error?.message || 'Gemini API request failed.'
      );
    }

    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new ApiError(502, 'Gemini API returned an empty response.');
    }

    const parsed = JSON.parse(text);
    return normalizeAiDraft(
      { ...parsed, model_used: env.gemini.model },
      validated
    );
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(502, 'Unable to process Gemini intake summary.');
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Generates an unapproved multilingual administrative intake draft.
 * Prefers the python-ai FastAPI service and falls back to backend Gemini config if available.
 */
export async function generateIntakeDraft(payload) {
  const validated = validateIntakeInput(payload);

  try {
    return await callPythonAiService(validated);
  } catch (pythonErr) {
    if (env.gemini.isConfigured) {
      return await callGeminiDirect(validated);
    }
    throw new ApiError(
      pythonErr.statusCode || 503,
      `${pythonErr.message} Configure GEMINI_API_KEY in python-ai/.env (with FastAPI running on port 8000) or in backend/.env.`
    );
  }
}

async function generateNextCodes(client) {
  const [patientsRes, recordsRes] = await Promise.all([
    client.from('patients').select('synthetic_code'),
    client.from('care_coordination_records').select('record_code'),
  ]);

  if (patientsRes.error) {
    throwMappedSupabaseError(patientsRes.error, 'Failed to generate patient code');
  }
  if (recordsRes.error) {
    throwMappedSupabaseError(recordsRes.error, 'Failed to generate record code');
  }

  let maxPatientNum = 1000;
  for (const row of patientsRes.data || []) {
    const match = /^SYN-(\d+)$/i.exec(String(row.synthetic_code || ''));
    if (match) {
      maxPatientNum = Math.max(maxPatientNum, Number(match[1]));
    }
  }

  let maxIntakeNum = 700;
  for (const row of recordsRes.data || []) {
    const match = /^INT-(\d+)$/i.exec(String(row.record_code || ''));
    if (match) {
      maxIntakeNum = Math.max(maxIntakeNum, Number(match[1]));
    }
  }

  return {
    syntheticCode: `SYN-${maxPatientNum + 1}`,
    recordCode: `INT-${maxIntakeNum + 1}`,
  };
}

/**
 * Saves a staff-approved synthetic patient intake and coordination record into Supabase.
 * Strictly rejects unapproved drafts.
 */
export async function approveAndSaveIntake(payload) {
  if (payload?.staffApproved !== true) {
    throw new ApiError(
      400,
      'Authorized staff approval is required before saving an intake draft.'
    );
  }

  const reviewedBy = String(payload?.reviewedBy || '').trim();
  if (!reviewedBy) {
    throw new ApiError(400, 'Approving staff member name/role is required.');
  }

  const fullName = String(payload?.fullName || '').trim();
  const age = Number(payload?.age);
  const gender = String(payload?.gender || 'Prefer not to say').trim();
  const phone = String(payload?.phone || '').trim();
  const email = String(payload?.email || '').trim();
  const department = ALLOWED_DEPARTMENTS.has(payload?.department)
    ? payload.department
    : 'General Intake';
  const preferredLanguage = ALLOWED_LANGUAGES.has(payload?.preferredLanguage)
    ? payload.preferredLanguage
    : 'English';
  const detectedLanguage = String(
    payload?.detectedLanguage || preferredLanguage
  ).trim();
  const originalVisitReason = String(payload?.originalVisitReason || '').trim();
  const approvedSummary = String(payload?.approvedSummary || '').trim();
  const administrativeCategory = String(
    payload?.administrativeCategory || 'Multilingual Intake'
  ).trim();
  const routingNote = String(
    payload?.routingNote || `Route to ${department} • Staff-Approved Intake`
  ).trim();
  const keyPoints = Array.isArray(payload?.keyPoints)
    ? payload.keyPoints.map((p) => String(p).trim()).filter(Boolean)
    : [];

  if (!fullName || !phone || !originalVisitReason || !approvedSummary) {
    throw new ApiError(
      400,
      'Synthetic patient details, original input, and approved summary are required.'
    );
  }
  if (!Number.isInteger(age) || age < 0 || age > 120) {
    throw new ApiError(400, 'Valid synthetic age (0–120) is required.');
  }

  const client = requireSupabaseClient();
  const { syntheticCode, recordCode } = await generateNextCodes(client);
  const verifiedAt = new Date().toISOString();

  const { data: insertedPatient, error: patientErr } = await client
    .from('patients')
    .insert({
      synthetic_code: syntheticCode,
      full_name: fullName,
      age,
      gender,
      phone,
      email: email || `${syntheticCode.toLowerCase()}@synthetic-demo.org`,
      department,
      visit_reason: approvedSummary,
      intake_status: 'Verified',
      coordination_stage: 'Ready for Desk',
      is_synthetic: true,
    })
    .select()
    .single();

  if (patientErr) {
    throwMappedSupabaseError(
      patientErr,
      'Failed to save approved synthetic patient'
    );
  }

  const { data: insertedRecord, error: recordErr } = await client
    .from('care_coordination_records')
    .insert({
      record_code: recordCode,
      patient_id: insertedPatient.id,
      record_type: 'coordination_brief',
      title: `Multilingual Intake (${preferredLanguage})`,
      category: administrativeCategory,
      department,
      routing_suggestion: routingNote,
      ai_organization_note: `Original Patient Response (${detectedLanguage}): "${originalVisitReason}"`,
      summary_bullets: [approvedSummary, ...keyPoints],
      follow_up_draft: null,
      staff_verified: true,
      verified_by: reviewedBy,
      verified_at: verifiedAt,
    })
    .select()
    .single();

  if (recordErr) {
    // Clean up orphaned synthetic patient if coordination record insert fails
    await client.from('patients').delete().eq('id', insertedPatient.id);
    throwMappedSupabaseError(
      recordErr,
      'Failed to save approved intake coordination record'
    );
  }

  return {
    patient: insertedPatient,
    coordinationRecord: insertedRecord,
  };
}
