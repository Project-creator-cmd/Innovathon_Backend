import mongoose from 'mongoose';

const scholarshipSchema = new mongoose.Schema({
  // Primary fields
  title: {
    type: String,
    required: true,
    trim: true
  },
  name: {
    type: String,
    trim: true
  },
  provider: {
    type: String,
    default: 'Government of India'
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  scholarshipAmount: {
    type: Number
  },
  
  // Eligibility criteria
  category: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'All'],
    default: 'All'
  },
  educationLevel: {
    type: String,
    required: true
  },
  state: {
    type: String,
    default: 'All India'
  },
  incomeLimit: {
    type: Number,
    required: true
  },
  maxIncome: {
    type: Number
  },
  
  // Application details
  registrationStartDate: {
    type: Date,
    required: true
  },
  deadline: {
    type: Date,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  applicationLink: {
    type: String,
    required: true
  },
  apply_link: {
    type: String
  },
  
  // Status (dynamically calculated)
  status: {
    type: String,
    enum: ['live', 'upcoming', 'closed'],
    default: 'live'
  },
  
  // Additional info
  stackable: {
    type: Boolean,
    default: true
  },
  careerPath: {
    type: String,
    enum: [
      'Engineering',
      'Medical',
      'MBA',
      'Study Abroad',
      'Government Exams',
      'Design',
      'PhD',
      'Startup',
      'Law',
      'Research',
      'Teaching',
      'General'
    ],
    default: 'General'
  },
  eligibilityRules: [{
    type: String
  }],
  documentsRequired: [{
    type: String
  }],
  trustScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  scamFlags: [{
    type: String
  }],
  verified: {
    type: Boolean,
    default: false
  },
  difficultyLevel: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium'
  },
  estimatedTimeToComplete: {
    type: String,
    default: '30-45 minutes'
  },
  successRate: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Performance indexes
scholarshipSchema.index({ deadline: 1 });
scholarshipSchema.index({ registrationStartDate: 1 });
scholarshipSchema.index({ maxIncome: 1 });
scholarshipSchema.index({ category: 1 });
scholarshipSchema.index({ educationLevel: 1 });
scholarshipSchema.index({ status: 1, deadline: 1 });
scholarshipSchema.index({ status: 1, amount: -1 });

const Scholarship = mongoose.model('Scholarship', scholarshipSchema);

export default Scholarship;
