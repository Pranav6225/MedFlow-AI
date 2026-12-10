import {
  approveAndSaveIntake,
  generateIntakeDraft,
} from '../services/intakeService.js';

/**
 * POST /api/intake/draft
 * Converts multilingual synthetic patient input into an unapproved administrative draft.
 */
export async function postIntakeDraft(req, res, next) {
  try {
    const draft = await generateIntakeDraft(req.body);
    return res.status(200).json({
      success: true,
      data: draft,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * POST /api/intake/approve
 * Saves a staff-approved synthetic patient intake & coordination record to Supabase.
 */
export async function postApprovedIntake(req, res, next) {
  try {
    const saved = await approveAndSaveIntake(req.body);
    return res.status(201).json({
      success: true,
      data: saved,
    });
  } catch (error) {
    return next(error);
  }
}
