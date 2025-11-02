import express from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  searchUsers,
  getStorageStats
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.get('/search-users', protect, searchUsers);
router.get('/storage-stats', protect, getStorageStats);

export default router;
