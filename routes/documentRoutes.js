import express from 'express';
import {
  uploadDocument,
  getUserDocuments,
  checkDocumentReadiness,
  deleteDocument,
  getOverallReadiness
} from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/upload', protect, uploadDocument);
router.get('/', protect, getUserDocuments);
router.get('/readiness/:scholarshipId', protect, checkDocumentReadiness);
router.get('/overall-readiness', protect, getOverallReadiness);
router.delete('/:id', protect, deleteDocument);

export default router;
