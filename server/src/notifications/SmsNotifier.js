const { getRecipients } = require('./recipients');
const { formatPhoneForSms } = require('./messages');

class SmsNotifier {
    constructor(sendText) {
        this.sendText = sendText;
    }

    async update(eventType, data) {
        const recipients = await getRecipients(eventType, data);

        await Promise.all(recipients.map(recipient => {
            const to = formatPhoneForSms(recipient.phone);
            return to ? this.sendText(to, recipient.message) : null;
        }));
    }
}

module.exports = { SmsNotifier };