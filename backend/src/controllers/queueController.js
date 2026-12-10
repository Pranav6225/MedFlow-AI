import { listQueueTokens } from '../services/queueService.js';

/**
 * GET /api/queue
 * Lists synthetic patient queue tokens.
 */
export async function getQueue(req, res, next) {
  try {
    const { department, status, priority } = req.query;
    const tokens = await listQueueTokens({ department, status, priority });
    return res.status(200).json({
      success: true,
      count: tokens.length,
      data: tokens,
    });
  } catch (error) {
    return next(error);
  }
}
