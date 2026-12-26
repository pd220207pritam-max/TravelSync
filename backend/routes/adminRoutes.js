import express from 'express';
import {
  getAdminStats,
  getAllUsers,
  getAllTrips,
  createDestination,
  updateDestination,
  deleteDestination,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/trips', getAllTrips);

router.post('/destinations', createDestination);
router
  .route('/destinations/:id')
  .put(updateDestination)
  .delete(deleteDestination);

router.post('/categories', createCategory);
router.route('/categories/:id').put(updateCategory).delete(deleteCategory);

export default router;
