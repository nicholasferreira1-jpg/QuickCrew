const { EventSubject } = require('../events/EventSubject');

function createRecordingObserver() {
    return {
        received: [],
        update(eventType, data) {
            this.received.push({ eventType, data });
        },
    };
}

describe('EventSubject', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());
    
    test('should notify every registered observer', async () => {
        const subject = new EventSubject();
        const first = createRecordingObserver();
        const second = createRecordingObserver();
        subject.addObserver(first);
        subject.addObserver(second);

        await subject.notify('job_posted', { jobId: 1 });

        expect(first.received).toHaveLength(1);
        expect(second.received).toHaveLength(1);
    });

    test('should pass the event type and data to observers', async () => {
        const subject = new EventSubject();
        const observer = createRecordingObserver();
        subject.addObserver(observer);

        await subject.notify('claim_created', { claimId: 5 });

        expect(observer.received[0]).toEqual({ eventType: 'claim_created', data: { claimId: 5 } });
    });

    test('should keep notifying other observers when one of them fails', async () => {
        const subject = new EventSubject();
        const broken = { update() { throw new Error('Text service is down'); } };
        const working = createRecordingObserver();
        subject.addObserver(broken);
        subject.addObserver(working);

        await expect(subject.notify('job_posted', {})).resolves.not.toThrow();
        expect(working.received).toHaveLength(1);
    });

    test('should keep notifying other observers when an async observer fails', async () => {
        const subject = new EventSubject();
        const broken = { async update() { throw new Error('Text service is down'); } };
        const working = createRecordingObserver();
        subject.addObserver(broken);
        subject.addObserver(working);

        await expect(subject.notify('job_posted', {})).resolves.not.toThrow();
        expect(working.received).toHaveLength(1);
    });
});