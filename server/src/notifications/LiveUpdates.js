const { getRecipients } = require('./recipients');

class LiveUpdates {
    constructor(io, findRecipients = getRecipients) {
    }

    async update(eventType, data) {
    }
}

module.exports = { LiveUpdates };