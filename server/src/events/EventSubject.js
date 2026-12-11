// Observer pattern: the subject keeps a list of observers and tells each one when something happens.
class EventSubject {
    constructor() {
        this.observers = [];
    }

    addObserver(observer) {
        this.observers.push(observer);
    }

    // Observers run independently, so one failing (like a text service being down) can't stop the others
    async notify(eventType, data) {
        const results = await Promise.allSettled(
            this.observers.map(observer => Promise.resolve().then(() => observer.update(eventType, data)))
        );

        results
            .filter(result => result.status === 'rejected')
            .forEach(result => console.error(`An observer failed on ${eventType}:`, result.reason.message));
    }
}

module.exports = { EventSubject };