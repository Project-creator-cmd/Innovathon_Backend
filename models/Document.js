import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  documentType: {
    type: String,
    required: true,
    enum: [
      'Aadhaar Card',
      'Income Certificate',
      'Caste Certificate',
      'Academic Transcripts',
      'Class X Marksheet',
      'Class XII Marksheet',
      'Degree Certificate',
      'Bank Account Details',
      'Passport Photo',
      'Domicile Certificate',
      'Disability Certificate',
      'Sports Certificate',
      'Other'
    ]
  },
  fileName: {
    type: String,
    required: true
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'verified', 'rejected', 'expired'],
    default: 'pending'
  },
  expiryDate: {
    type: Date
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  },
  verifiedAt: {
    type: Date
  },
  issues: [{
    type: String
  }]
});

const Document = mongoose.model('Document', documentSchema);

export default Document;
