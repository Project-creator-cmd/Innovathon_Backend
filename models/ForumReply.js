import mongoose from 'mongoose';

const forumReplySchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ForumQuestion',
    required: true,
    index: true
  },
  content: {
    type: String,
    required: [true, 'Please provide reply content'],
    trim: true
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
  isAccepted: {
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
forumReplySchema.index({ questionId: 1, createdAt: 1 });
forumReplySchema.index({ author: 1, createdAt: -1 });

// Update timestamp on save
forumReplySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

const ForumReply = mongoose.model('ForumReply', forumReplySchema);

export default ForumReply;
