import express from 'express';
import {
  getSuccessStories,
  getSuccessStoriesByScholarship,
  submitSuccessStory
} from '../controllers/successStoryController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSuccessStories);
router.get('/scholarship/:id', getSuccessStoriesByScholarship);
router.post('/', protect, submitSuccessStory);

export default router;
