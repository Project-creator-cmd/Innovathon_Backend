import express from 'express';
import {
  getCareerRoadmap,
  getCareerPathScholarships,
  generateRoadmap,
  getUserRoadmap,
  updateMilestoneStatus
} from '../controllers/roadmapController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// New career-based roadmap routes
router.get('/', protect, getCareerRoadmap);
router.get('/:careerPath', protect, getCareerPathScholarships);

// Legacy routes (for backward compatibility)
router.post('/generate', protect, generateRoadmap);
router.put('/milestone/:year', protect, updateMilestoneStatus);

export default router;
