import mongoose from 'mongoose';

const forumQuestionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a question title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a question description'],
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: [
      'General',
      'Application Process',
      'Eligibility',
      'Documents',
      'Deadlines',
      'Financial Aid',
      'Success Stories',
      'Technical Issues',
      'Other'
    ],
    default: 'General',
    index: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  upvotes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  repliesCount: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Performance indexes
forumQuestionSchema.index({ createdAt: -1 });
forumQuestionSchema.index({ category: 1, createdAt: -1 });
forumQuestionSchema.index({ author: 1, createdAt: -1 });
forumQuestionSchema.index({ title: 'text', description: 'text' });

// Update timestamp on save
forumQuestionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const ForumQuestion = mongoose.model('ForumQuestion', forumQuestionSchema);

export default ForumQuestion;
