import express from 'express';
import { sendChatMessage, getChatHistory } from '../controllers/chatController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, sendChatMessage);
router.get('/history', protect, getChatHistory);

export default router;
