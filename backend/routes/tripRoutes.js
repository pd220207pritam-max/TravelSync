import express from 'express';
import {
  getTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip,
  addItineraryItem,
  updateItineraryItem,
  deleteItineraryItem,
} from '../controllers/tripController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getTrips).post(createTrip);
router.route('/:id').get(getTripById).put(updateTrip).delete(deleteTrip);

router.post('/:id/itinerary', addItineraryItem);
router
  .route('/:id/itinerary/:itemId')
  .put(updateItineraryItem)
  .delete(deleteItineraryItem);

export default router;
