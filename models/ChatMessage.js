import mongoose from 'mongoose';

const chatMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  message: {
    type: String,
    required: true
  },
  response: {
    type: String,
    required: true
  },
  scholarshipsRecommended: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship'
  }],
  intent: {
    type: String,
    enum: ['query', 'recommendation', 'deadline', 'eligibility', 'document', 'general']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);

export default ChatMessage;
