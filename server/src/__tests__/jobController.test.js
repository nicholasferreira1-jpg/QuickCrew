const jobService = require('../services/jobService');
const { postJob, listJobs, listMyJobs } = require('../controllers/jobController');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

const req = { body: { title: 'Apartment move' }, user: { id: 1 } };

const handlers = [
    ['postJob', postJob, 'createJob'],
    ['listJobs', listJobs, 'getAllJobs'],
    ['listMyJobs', listMyJobs, 'getJobsForOwner'],
];

describe('jobController error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test('postJob sends validation problems with a 400', async () => {
        const error = Object.assign(new Error('Invalid job data'), {
            status: 400,
            details: ['Invalid Date.'],
        });
        jest.spyOn(jobService, 'createJob').mockRejectedValue(error);
        const res = mockResponse();

        await postJob(req, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid job data', errors: ['Invalid Date.'] });
    });

    test.each(handlers)('%s sends a 500 for an unexpected error', async (name, handler, serviceMethod) => {
        jest.spyOn(jobService, serviceMethod).mockRejectedValue(new Error('database crashed'));
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Something went wrong. Please try again.' });
    });
});