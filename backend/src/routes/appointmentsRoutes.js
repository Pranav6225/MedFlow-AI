import { Router } from 'express';
import { getAppointments } from '../controllers/appointmentsController.js';

const router = Router();

router.get('/', getAppointments);

export default router;
