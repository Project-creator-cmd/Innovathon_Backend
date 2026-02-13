import User from '../models/User.js';
import {
  generateDeadlineNotifications,
  getStudentNotifications,
  getUnreadCount,
  markNotificationAsRead,
  markAllAsRead as markAllNotificationsAsRead
} from '../services/notificationService.js';

/**
 * @desc    Get user notifications (generates new ones if needed)
 * @route   GET /api/notifications
 * @access  Private
 */
export const getNotifications = async (req, res) => {
  try {
    const student = await User.findById(req.user._id).lean();
    
    if (!student) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate deadline notifications dynamically
    await generateDeadlineNotifications(student);

    // Fetch notifications
    const notifications = await getStudentNotifications(student._id, 20);

    res.json(notifications);
  } catch (error) {
    console.error('Error in getNotifications:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get unread notification count
 * @route   GET /api/notifications/unread-count
 * @access  Private
 */
export const getUnreadNotificationCount = async (req, res) => {
  try {
    const student = await User.findById(req.user._id).lean();
    
    if (!student) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate deadline notifications dynamically
    await generateDeadlineNotifications(student);

    // Get unread count
    const count = await getUnreadCount(student._id);

    res.json({ count });
  } catch (error) {
    console.error('Error in getUnreadNotificationCount:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Mark notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
export const markAsRead = async (req, res) => {
  try {
    const notification = await markNotificationAsRead(
      req.params.id,
      req.user._id
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json(notification);
  } catch (error) {
    console.error('Error in markAsRead:', error);
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/notifications/mark-all-read
 * @access  Private
 */
export const markAllAsRead = async (req, res) => {
  try {
    await markAllNotificationsAsRead(req.user._id);

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error in markAllAsRead:', error);
    res.status(500).json({ message: error.message });
  }
};
