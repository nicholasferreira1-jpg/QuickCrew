const notificationService = require('../services/notificationService');
const { sendError } = require('../utils/sendError');

async function listNotifications(req, res) {
    try {
        res.json(await notificationService.getNotifications(req.user.id));
    } catch (error) {
        sendError(res, error);
    }
}

async function handleMarkRead(req, res) {
    try {
        await notificationService.markAllRead(req.user.id);
        res.json({ message: 'Notifications marked as read.' });
    } catch (error) {
        sendError(res, error);
    }
}

module.exports = { listNotifications, handleMarkRead };