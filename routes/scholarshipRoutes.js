import express from 'express';
import {
  getAllScholarships,
  getAllScholarshipsByStatus,
  getScholarshipById,
  getEligibleScholarshipsByStatus,
  getClosingSoonScholarships,
  getHighAmountScholarships,
  getDashboardStats,
  applyForScholarship,
  getUserApplications
} from '../controllers/scholarshipController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// New optimized endpoints
router.get('/all', protect, getAllScholarshipsByStatus);
router.get('/eligible', protect, getEligibleScholarshipsByStatus);

// Legacy/utility endpoints
router.get('/', protect, getAllScholarships);
router.get('/stats', protect, getDashboardStats);
router.get('/closing-soon', protect, getClosingSoonScholarships);
router.get('/high-amount', protect, getHighAmountScholarships);
router.get('/applications', protect, getUserApplications);
router.post('/:id/apply', protect, applyForScholarship);
router.get('/:id', protect, getScholarshipById);

export default router;
