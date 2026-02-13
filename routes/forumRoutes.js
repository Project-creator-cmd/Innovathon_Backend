import express from 'express';
import {
  createQuestion,
  getQuestions,
  getQuestionById,
  createReply,
  toggleQuestionUpvote,
  toggleReplyUpvote,
  getMyQuestions,
  getMyReplies,
  deleteQuestion,
  deleteReply
} from '../controllers/forumController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Question routes
router.post('/question', protect, createQuestion);
router.get('/questions', protect, getQuestions);
router.get('/question/:id', protect, getQuestionById);
router.delete('/question/:id', protect, deleteQuestion);

// Reply routes
router.post('/reply/:questionId', protect, createReply);
router.delete('/reply/:id', protect, deleteReply);

// Upvote routes
router.post('/upvote/question/:id', protect, toggleQuestionUpvote);
router.post('/upvote/reply/:id', protect, toggleReplyUpvote);

// User activity routes
router.get('/my-questions', protect, getMyQuestions);
router.get('/my-replies', protect, getMyReplies);

export default router;
