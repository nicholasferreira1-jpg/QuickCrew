const { ActivityLogger } = require('../notifications/ActivityLogger');

describe('ActivityLogger', () => {
    const originalEnv = process.env.NODE_ENV;
    const logger = new ActivityLogger();

    beforeEach(() => {
        process.env.NODE_ENV = 'development';
        jest.spyOn(console, 'log').mockImplementation(() => {});
    });

    afterEach(() => {
        process.env.NODE_ENV = originalEnv;
        jest.restoreAllMocks();
    });

    test('logs the event with the job and claim ids', () => {
        logger.update('claim_created', { job: { id: 3 }, claim: { id: 7 } });

        expect(console.log).toHaveBeenCalledWith(expect.stringContaining('claim_created job=3 claim=7'));
    });

    test('uses a dash when there is no job or claim', () => {
        logger.update('job_posted', {});

        expect(console.log).toHaveBeenCalledWith(expect.stringContaining('job_posted job=- claim=-'));
    });

    test('stays quiet while tests are running', () => {
        process.env.NODE_ENV = 'test';

        logger.update('job_posted', { job: { id: 1 } });

        expect(console.log).not.toHaveBeenCalled();
    });
});