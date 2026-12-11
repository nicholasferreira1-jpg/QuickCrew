const { jobEvents } = require('./jobEvents');
const { ActivityLogger } = require('../notifications/ActivityLogger');
const { InAppNotifier } = require('../notifications/InAppNotifier');
const { SmsNotifier } = require('../notifications/SmsNotifier');
const { createSmsSender } = require('../notifications/SmsSender');

// Adding a new reaction to job events means adding one observer here, without changing the job or claim code
function registerObservers() {
    jobEvents.addObserver(new ActivityLogger());
    jobEvents.addObserver(new InAppNotifier());
    jobEvents.addObserver(new SmsNotifier(createSmsSender()));
}

module.exports = { registerObservers };