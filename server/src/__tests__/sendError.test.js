const { sendError } = require('../utils/sendError');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

describe('sendError', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test('uses the error status and message', () => {
        const res = mockResponse();
        const error = Object.assign(new Error('Job not found.'), { status: 404 });

        sendError(res, error);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'Job not found.' });
    });

    test('includes the list of problems when there are details', () => {
        const res = mockResponse();
        const error = Object.assign(new Error('Invalid job data'), {
            status: 400,
            details: ['Invalid Date.'],
        });

        sendError(res, error);

        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid job data', errors: ['Invalid Date.'] });
    });

    test('hides unexpected errors behind a 500', () => {
        const res = mockResponse();

        sendError(res, new Error('database crashed'));

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Something went wrong. Please try again.' });
        expect(console.error).toHaveBeenCalled();
    });
});