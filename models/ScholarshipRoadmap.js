import mongoose from 'mongoose';

const roadmapSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  currentStage: {
    type: String,
    enum: ['High School', 'Undergraduate', 'Postgraduate', 'Doctorate'],
    required: true
  },
  field: {
    type: String,
    required: true
  },
  milestones: [{
    year: Number,
    stage: String,
    scholarships: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scholarship'
    }],
    estimatedAmount: Number,
    status: {
      type: String,
      enum: ['upcoming', 'active', 'completed'],
      default: 'upcoming'
    }
  }],
  totalEstimatedFunding: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const ScholarshipRoadmap = mongoose.model('ScholarshipRoadmap', roadmapSchema);

export default ScholarshipRoadmap;
