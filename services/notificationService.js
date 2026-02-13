import Notification from '../models/Notification.js';
import Scholarship from '../models/Scholarship.js';
import { isEligibleForScholarship } from '../utils/eligibilityService.js';

/**
 * Calculate days remaining until deadline
 */
const calculateDaysRemaining = (deadline) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const deadlineDate = new Date(deadline);
  deadlineDate.setHours(0, 0, 0, 0);
  
  const diffTime = deadlineDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Generate deadline notifications for a student
 * Called when user logs in or accesses notifications
 */
export const generateDeadlineNotifications = async (student) => {
  try {
    // Fetch all scholarships
    const scholarships = await Scholarship.find({}).lean();
    
    let generatedCount = 0;

    for (const scholarship of scholarships) {
      try {
        const daysRemaining = calculateDaysRemaining(scholarship.deadline);

        // Only create notifications for deadlines within 31 days
        if (daysRemaining <= 31 && daysRemaining >= 0) {
          // Check if student is eligible
          const isEligible = isEligibleForScholarship(student, scholarship);

          if (isEligible) {
            // Check if notification already exists
            const existingNotification = await Notification.findOne({
              studentId: student._id,
              scholarshipId: scholarship._id,
              type: 'deadline'
            });

            if (!existingNotification) {
              // Create new notification
              await Notification.create({
                studentId: student._id,
                title: 'Scholarship Deadline Approaching',
                message: `${scholarship.name} deadline in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}.`,
                scholarshipId: scholarship._id,
                type: 'deadline',
                isRead: false
              });

              generatedCount++;
            }
          }
        }
      } catch (error) {
        // Skip this scholarship if there's an error (e.g., duplicate key)
        if (error.code !== 11000) {
          console.error(`Error processing scholarship ${scholarship._id}:`, error.message);
        }
      }
    }

    return { success: true, generatedCount };
  } catch (error) {
    console.error('Error generating deadline notifications:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get notifications for a student
 */
export const getStudentNotifications = async (studentId, limit = 20) => {
  try {
    const notifications = await Notification.find({ studentId })
      .populate('scholarshipId', 'name deadline amount')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return notifications;
  } catch (error) {
    console.error('Error fetching notifications:', error);
    throw error;
  }
};

/**
 * Get unread notification count
 */
export const getUnreadCount = async (studentId) => {
  try {
    const count = await Notification.countDocuments({
      studentId,
      isRead: false
    });

    return count;
  } catch (error) {
    console.error('Error getting unread count:', error);
    throw error;
  }
};

/**
 * Mark notification as read
 */
export const markNotificationAsRead = async (notificationId, studentId) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, studentId },
      { isRead: true },
      { new: true }
    );

    return notification;
  } catch (error) {
    console.error('Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Mark all notifications as read
 */
export const markAllAsRead = async (studentId) => {
  try {
    const result = await Notification.updateMany(
      { studentId, isRead: false },
      { isRead: true }
    );

    return result;
  } catch (error) {
    console.error('Error marking all as read:', error);
    throw error;
  }
};

/**
 * Delete old notifications (cleanup - optional)
 */
export const deleteOldNotifications = async (daysOld = 30) => {
  try {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await Notification.deleteMany({
      createdAt: { $lt: cutoffDate },
      isRead: true
    });

    return result;
  } catch (error) {
    console.error('Error deleting old notifications:', error);
    throw error;
  }
};
