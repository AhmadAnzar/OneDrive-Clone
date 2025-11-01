import express from 'express';
import {
  shareFile,
  removeShare,
  updatePermission,
  createPublicLink,
  disablePublicLink,
  getSharedWithMe,
  getSharedByMe
} from '../controllers/shareController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/shared-with-me', protect, getSharedWithMe);
router.get('/shared-by-me', protect, getSharedByMe);
router.post('/:id', protect, shareFile);
router.delete('/:id/user/:userId', protect, removeShare);
router.put('/:id/user/:userId', protect, updatePermission);
router.post('/:id/public', protect, createPublicLink);
router.delete('/:id/public', protect, disablePublicLink);

export default router;
