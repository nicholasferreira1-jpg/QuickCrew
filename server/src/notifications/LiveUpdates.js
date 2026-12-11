const { getRecipients } = require('./recipients');

class LiveUpdates {
    constructor(io, findRecipients = getRecipients) {
        this.io = io;
        this.findRecipients = findRecipients;
    }

    async update(eventType, data) {
        this.io.emit('jobs_changed', { jobId: data.job.id });

        // Each user's socket joins the room "user:<id>", so a notification reaches only that person
        const recipients = await this.findRecipients(eventType, data);
        recipients.forEach(recipient => {
            this.io.to(`user:${recipient.userId}`).emit('new_notification', { message: recipient.message });
        });
    }
}

module.exports = { LiveUpdates };