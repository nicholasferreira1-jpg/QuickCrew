const notificationService = require('../services/notificationService');
const { listNotifications, handleMarkRead } = require('../controllers/notificationController');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

const req = { user: { id: 1 } };

describe('notificationController error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test.each([
        ['listNotifications', listNotifications, 'getNotifications'],
        ['handleMarkRead', handleMarkRead, 'markAllRead'],
    ])('%s sends a 500 for an unexpected error', async (name, handler, serviceMethod) => {
        jest.spyOn(notificationService, serviceMethod).mockRejectedValue(new Error('database crashed'));
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Something went wrong. Please try again.' });
    });
});