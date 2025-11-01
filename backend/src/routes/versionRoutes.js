import express from 'express';
import {
  getVersions,
  uploadVersion,
  restoreVersion,
  deleteVersion
} from '../controllers/versionController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/:fileId', protect, getVersions);
router.post('/:fileId', protect, upload.single('file'), uploadVersion);
router.post('/:versionId/restore', protect, restoreVersion);
router.delete('/:versionId', protect, deleteVersion);

export default router;
