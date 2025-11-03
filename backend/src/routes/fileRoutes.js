import express from 'express';
import {
  uploadFile,
  getFiles,
  getFileById,
  downloadFile,
  createFolder,
  createDocument,
  renameFile,
  moveFile,
  copyFile,
  deleteFile as deleteFileController,
  getBreadcrumbs
} from '../controllers/fileController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post('/upload', protect, upload.single('file'), uploadFile);
router.post('/folder', protect, createFolder);
router.post('/document', protect, createDocument);
router.get('/', protect, getFiles);
router.get('/:id', protect, getFileById);
router.get('/:id/download', protect, downloadFile);
router.get('/:id/breadcrumbs', protect, getBreadcrumbs);
router.put('/:id/rename', protect, renameFile);
router.put('/:id/move', protect, moveFile);
router.post('/:id/copy', protect, copyFile);
router.delete('/:id', protect, deleteFileController);

export default router;
