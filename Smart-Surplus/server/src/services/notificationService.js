const { Notification } = require('../models');

class NotificationService {
  /**
   * Send a notification to a specific user.
   */
  static async send(userId, title, message, type = 'SYSTEM') {
    try {
      return await Notification.create({
        user_id: userId,
        title,
        message,
        notification_type: type,
        is_read: false,
      });
    } catch (err) {
      console.error(`[NotificationService] Error creating notification for user ${userId}:`, err.message);
      return null;
    }
  }
}

module.exports = NotificationService;
