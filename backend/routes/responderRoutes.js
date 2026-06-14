import express from 'express';
import {
  getResponders,
  assignResponder,
  getMyEmergencies,
  updateAvailability,
} from '../controllers/responderController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getResponders);
router.post('/assign', authorize('admin'), assignResponder);
router.get('/my-emergencies', authorize('responder'), getMyEmergencies);
router.put('/availability', authorize('responder'), updateAvailability);

export default router;
