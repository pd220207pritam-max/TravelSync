import express from 'express';
import {
  getProfile,
  updateProfile,
  updatePassword,
  getDashboardStats,
} from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/password', updatePassword);
router.get('/dashboard', getDashboardStats);

export default router;
