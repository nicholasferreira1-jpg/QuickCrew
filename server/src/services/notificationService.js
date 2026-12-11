const { Notification } = require('../models');

const NOTIFICATION_LIMIT = 50;

async function getNotifications(userId) {
    const [notifications, unreadCount] = await Promise.all([
        Notification.findAll({
            where: { userId },
            order: [['createdAt', 'DESC'], ['id', 'DESC']],
            limit: NOTIFICATION_LIMIT,
        }),
        Notification.count({ where: { userId, isRead: false } }),
    ]);

    return { notifications, unreadCount };
}

async function markAllRead(userId) {
    await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
}

module.exports = { getNotifications, markAllRead };