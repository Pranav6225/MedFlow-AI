import { Router } from 'express';
import { getPatient, getPatients } from '../controllers/patientsController.js';

const router = Router();

router.get('/', getPatients);
router.get('/:id', getPatient);

export default router;
