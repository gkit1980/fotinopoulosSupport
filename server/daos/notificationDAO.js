const Notification = require('../models/notification');

// Import the necessary modules and dependencies

// Define the AnouncementDAO class
class NotificationDAO {
    // Method to create a new anouncement
    async createNotification(notificationData) {
        try {
            console.log(notificationData);
            const newAnouncement = new Notification(notificationData);
            const savedNotification = await newAnouncement.save();
            return savedNotification;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    // Method to get all anouncements
    async getAllNotifications() {
        try {
            const allNotifications = await Notification.find();
            return allNotifications;
        } catch (error) {
            throw error;
        }
    }

    async getNotificationsPage({ page, pageSize }) {
        try {
            const [items, total] = await Promise.all([
                Notification.find()
                    .sort({ createdAt: -1, _id: -1 })
                    .skip((page - 1) * pageSize)
                    .limit(pageSize),
                Notification.countDocuments()
            ]);

            return { items, total };
        } catch (error) {
            throw new Error(`Failed to get paginated notifications: ${error.message}`);
        }
    }

    // Method to get a specific anouncement by ID
    async getNotificationById(notificationId) {
        try {
            const notification = await Notification.findById(notificationId);
            return notification;
        } catch (error) {
            throw error;
        }
    }

  
}

// Export an instance of the AnouncementDAO class
module.exports = new NotificationDAO();