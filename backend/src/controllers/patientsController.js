import { getPatientById, listPatients } from '../services/patientsService.js';

/**
 * GET /api/patients
 * Lists synthetic demo patients with optional department or intakeStatus filters.
 */
export async function getPatients(req, res, next) {
  try {
    const { department, intakeStatus } = req.query;
    const patients = await listPatients({ department, intakeStatus });
    return res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * GET /api/patients/:id
 * Retrieves a single synthetic patient by UUID or synthetic_code (e.g. SYN-1001).
 */
export async function getPatient(req, res, next) {
  try {
    const patient = await getPatientById(req.params.id);
    return res.status(200).json({
      success: true,
      data: patient,
    });
  } catch (error) {
    return next(error);
  }
}
