import { Router } from 'express';
import { getFollowUps } from '../controllers/followUpsController.js';

const router = Router();

router.get('/', getFollowUps);

export default router;
