import express from 'express';
import {
  getFavourites,
  toggleFavourite,
} from '../controllers/favouriteController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getFavourites);
router.post('/:destinationId', toggleFavourite);

export default router;
