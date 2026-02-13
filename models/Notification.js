import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  scholarshipId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scholarship'
  },
  type: {
    type: String,
    default: 'deadline',
    enum: ['deadline', 'new_scholarship', 'update', 'general']
  },
  isRead: {
    type: Boolean,
    default: false,
    index: true
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Compound index to prevent duplicate deadline notifications
notificationSchema.index({ studentId: 1, scholarshipId: 1, type: 1 }, { unique: true, sparse: true });

// Index for efficient queries
notificationSchema.index({ studentId: 1, isRead: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;
