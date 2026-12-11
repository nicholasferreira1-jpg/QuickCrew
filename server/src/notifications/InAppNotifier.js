const { Notification } = require('../models');
const { getRecipients } = require('./recipients');

class InAppNotifier {
    async update(eventType, data) {
        const recipients = await getRecipients(eventType, data);

        await Notification.bulkCreate(recipients.map(recipient => ({
            userId: recipient.userId,
            type: eventType,
            message: recipient.message,
            jobId: recipient.jobId,
        })));
    }
}

module.exports = { InAppNotifier };