import { listCoordinationRecords } from '../services/coordinationService.js';

/**
 * GET /api/coordination
 * Lists non-diagnostic care coordination briefs and document packets.
 */
export async function getCoordinationRecords(req, res, next) {
  try {
    const { patientId, recordType, staffVerified } = req.query;
    const records = await listCoordinationRecords({
      patientId,
      recordType,
      staffVerified,
    });
    return res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    return next(error);
  }
}
