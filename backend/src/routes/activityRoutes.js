import express from 'express';
import {
  getActivities,
  getFileActivities
} from '../controllers/activityController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getActivities);
router.get('/file/:fileId', protect, getFileActivities);

export default router;
