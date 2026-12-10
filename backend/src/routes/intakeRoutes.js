import { Router } from 'express';
import {
  postApprovedIntake,
  postIntakeDraft,
} from '../controllers/intakeController.js';

const router = Router();

router.post('/draft', postIntakeDraft);
router.post('/approve', postApprovedIntake);

export default router;
