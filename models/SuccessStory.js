import mongoose from 'mongoose';

const successStorySchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: true
  },
  scholarshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship',
    required: true
  },
  scholarshipName: {
    type: String,
    required: true
  },
  amountWon: {
    type: Number,
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  marks10: {
    type: Number
  },
  marks12: {
    type: Number
  },
  instituteName: {
    type: String
  },
  strategy: {
    type: String,
    required: true
  },
  tips: [{
    type: String
  }],
  testimonial: {
    type: String
  },
  verified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const SuccessStory = mongoose.model('SuccessStory', successStorySchema);

export default SuccessStory;
