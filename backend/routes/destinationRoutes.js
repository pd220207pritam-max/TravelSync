import express from 'express';
import {
  getDestinations,
  getDestinationById,
  getCategories,
} from '../controllers/destinationController.js';

const router = express.Router();

router.get('/', getDestinations);
router.get('/categories', getCategories);
router.get('/:id', getDestinationById);

export default router;
