const mockCreate = jest.fn();
jest.mock('twilio', () => jest.fn(() => ({ messages: { create: mockCreate } })));

const { createSmsSender } = require('../notifications/smsSender');

describe('createSmsSender', () => {
    const savedEnv = { ...process.env };

    beforeEach(() => {
        delete process.env.TWILIO_ACCOUNT_SID;
        delete process.env.TWILIO_AUTH_TOKEN;
        delete process.env.TWILIO_PHONE_NUMBER;
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        process.env = { ...savedEnv };
        jest.restoreAllMocks();
        mockCreate.mockReset();
    });

    test('logs the text instead of sending it when Twilio is not set up', async () => {
        process.env.NODE_ENV = 'development';
        const send = createSmsSender();

        await send('+15035551234', 'You were approved');

        expect(console.log).toHaveBeenCalledWith(expect.stringContaining('SMS not sent'));
        expect(mockCreate).not.toHaveBeenCalled();
    });

    test('does not log during tests', async () => {
        process.env.NODE_ENV = 'test';
        const send = createSmsSender();

        await send('+15035551234', 'You were approved');

        expect(console.log).not.toHaveBeenCalled();
    });

    test('sends through Twilio when it is set up', async () => {
        process.env.TWILIO_ACCOUNT_SID = 'AC123';
        process.env.TWILIO_AUTH_TOKEN = 'secret';
        process.env.TWILIO_PHONE_NUMBER = '+15550001111';
        const send = createSmsSender();

        await send('+15035551234', 'You were approved');

        expect(mockCreate).toHaveBeenCalledWith({
            from: '+15550001111',
            to: '+15035551234',
            body: 'You were approved',
        });
    });
});