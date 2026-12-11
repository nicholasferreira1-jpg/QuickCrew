function createSmsSender() {
    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER } = process.env;

    // Without Twilio settings, texts are logged instead of sent, so the app works with or without Twilio
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
        return async (to, body) => {
            if (process.env.NODE_ENV !== 'test') {
                console.log(`[SMS not sent: Twilio not configured] To ${to}: ${body}`);
            }
        };
    }

    const client = require('twilio')(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    return (to, body) => client.messages.create({ from: TWILIO_PHONE_NUMBER, to, body });
}

module.exports = { createSmsSender };