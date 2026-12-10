import { listAppointments } from '../services/appointmentsService.js';

/**
 * GET /api/appointments
 * Lists scheduled synthetic appointments.
 */
export async function getAppointments(req, res, next) {
  try {
    const { department, status, date } = req.query;
    const appointments = await listAppointments({ department, status, date });
    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments,
    });
  } catch (error) {
    return next(error);
  }
}
