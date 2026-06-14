import express from 'express';
import {
  createEmergency,
  getEmergencies,
  getEmergency,
  updateEmergency,
  updateEmergencyStatus,
  deleteEmergency,
} from '../controllers/emergencyController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import {
  emergencyValidation,
  statusValidation,
  validate,
} from '../middleware/validationMiddleware.js';

const router = express.Router();


router.use(protect);


router.get('/', getEmergencies);


router.post('/', authorize('citizen', 'admin'), emergencyValidation, validate, createEmergency);

router.get('/:id', getEmergency);


router.put('/:id', authorize('citizen', 'admin'), updateEmergency);


router.put('/:id/status', authorize('responder', 'admin'), statusValidation, validate, updateEmergencyStatus);


router.delete('/:id', authorize('citizen', 'admin'), deleteEmergency);

export default router;
