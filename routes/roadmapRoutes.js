import express from 'express';
import {
  generateRoadmap,
  getUserRoadmap,
  updateMilestoneStatus
} from '../controllers/roadmapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate', protect, generateRoadmap);
router.get('/', protect, getUserRoadmap);
router.put('/milestone/:year', protect, updateMilestoneStatus);

export default router;
