import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  scholarshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship',
    required: true,
    index: true
  },
  appliedDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['applied', 'selected', 'rejected', 'pending'],
    default: 'applied'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for unique applications
applicationSchema.index({ studentId: 1, scholarshipId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);

export default Application;
