const { LiveUpdates } = require('../notifications/LiveUpdates');

function createFakeIo() {
    const sent = [];
    return {
        sent,
        emit(event, payload) {
            sent.push({ room: 'everyone', event, payload });
        },
        to(room) {
            return { emit: (event, payload) => sent.push({ room, event, payload }) };
        },
    };
}

const data = { job: { id: 3 } };

describe('LiveUpdates observer', () => {
    test('should tell every open page that jobs changed', async () => {
        const io = createFakeIo();
        const liveUpdates = new LiveUpdates(io, async () => []);

        await liveUpdates.update('job_posted', data);

        expect(io.sent).toContainEqual({ room: 'everyone', event: 'jobs_changed', payload: { jobId: 3 } });
    });

    test("should send each notification only to its recipient's room", async () => {
        const io = createFakeIo();
        const findRecipients = async () => [{ userId: 7, message: 'QuickCrew: Fast Movers posted a job.' }];
        const liveUpdates = new LiveUpdates(io, findRecipients);

        await liveUpdates.update('job_posted', data);

        expect(io.sent).toContainEqual({
            room: 'user:7',
            event: 'new_notification',
            payload: { message: 'QuickCrew: Fast Movers posted a job.' },
        });
    });

    test('should not send notifications when there are no recipients', async () => {
        const io = createFakeIo();
        const liveUpdates = new LiveUpdates(io, async () => []);

        await liveUpdates.update('job_posted', data);

        expect(io.sent).toHaveLength(1);
    });
});