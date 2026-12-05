const express = require('express');
const NotificationDAO = require('../daos/notificationDAO');

const router = express.Router();

router.get('/paged', async (req, res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const pageSize = req.query.limit === undefined ? 20 : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1) {
        return res.status(400).json({ error: 'page must be a positive integer' });
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
        return res.status(400).json({ error: 'limit must be an integer between 1 and 100' });
    }

    try {
        const result = await NotificationDAO.getNotificationsPage({ page, pageSize });
        res.json({ ...result, page, pageSize });
    } catch (error) {
        console.error('Failed to get paginated notifications:', error);
        res.status(500).json({ error: 'Failed to get paginated notifications' });
    }
});

// GET all Notifications
router.get('/',async (req, res) => {
    try {
        const Notifications = await NotificationDAO.getAllNotifications();
        res.json(Notifications);
    } catch (error) {
        next(error); // Pass the error to the error handling middleware
    }
});

// GET a specific Notification by ID
router.get('/:id', (req, res) => {
    const NotificationId = req.params.id;
    const Notification = NotificationDAO.getNotificationById(NotificationId);
    if (Notification) {
        res.json(Notification);
    } else {
        res.status(404).json({ error: 'Notification not found' });
    }
});


//create a new notification
router.post('/', async (req, res) => {
    try {
        const notification = req.body;
        const createdNotification = await NotificationDAO.createNotification(notification);
        res.status(201).json(createdNotification);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create notification' });
    }
});

module.exports = router;

