import { Router } from 'express';
import { getCoordinationRecords } from '../controllers/coordinationController.js';

const router = Router();

router.get('/', getCoordinationRecords);

export default router;
