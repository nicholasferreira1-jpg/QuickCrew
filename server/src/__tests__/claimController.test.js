const claimService = require('../services/claimService');
const { postClaim, handleReviewClaim, handleCancelClaim } = require('../controllers/claimController');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

const req = { params: { id: '1' }, body: { action: 'approve' }, user: { id: 5 } };

const handlers = [
    ['postClaim', postClaim, 'claimSpot'],
    ['handleReviewClaim', handleReviewClaim, 'reviewClaim'],
    ['handleCancelClaim', handleCancelClaim, 'cancelClaim'],
];

describe('claimController error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test.each(handlers)('%s sends the status from a known error', async (name, handler, serviceMethod) => {
        const error = Object.assign(new Error('Job not found.'), { status: 404 });
        jest.spyOn(claimService, serviceMethod).mockRejectedValue(error);
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(404);
        expect(res.json).toHaveBeenCalledWith({ error: 'Job not found.' });
    });

    test.each(handlers)('%s sends a 500 for an unexpected error', async (name, handler, serviceMethod) => {
        jest.spyOn(claimService, serviceMethod).mockRejectedValue(new Error('database crashed'));
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: expect.stringContaining('Something went wrong') });
        expect(console.error).toHaveBeenCalled();
    });
    
    test.each(handlers)('%s rejects an ID that is not a number', async (name, handler, serviceMethod) => {
        const spy = jest.spyOn(claimService, serviceMethod);
        const res = mockResponse();

        await handler({ ...req, params: { id: 'abc' } }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid ID.' });
        expect(spy).not.toHaveBeenCalled();
    });
});