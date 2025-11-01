import express from 'express';
import {
  getTrashedFiles,
  restoreFile,
  permanentlyDeleteFile,
  emptyTrash
} from '../controllers/trashController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, getTrashedFiles);
router.put('/:id/restore', protect, restoreFile);
router.delete('/:id', protect, permanentlyDeleteFile);
router.delete('/', protect, emptyTrash);

export default router;
