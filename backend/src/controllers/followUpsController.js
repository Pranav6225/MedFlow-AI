import { listFollowUps } from '../services/followUpsService.js';

/**
 * GET /api/follow-ups
 * Lists synthetic patient follow-up tasks and outreach reminders.
 */
export async function getFollowUps(req, res, next) {
  try {
    const { department, status, channel } = req.query;
    const followUps = await listFollowUps({ department, status, channel });
    return res.status(200).json({
      success: true,
      count: followUps.length,
      data: followUps,
    });
  } catch (error) {
    return next(error);
  }
}
