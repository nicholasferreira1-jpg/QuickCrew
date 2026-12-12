const businessService = require('../services/businessService');
const {
    listBusinesses, listFollowing, handleFollow, handleUnfollow,
} = require('../controllers/businessController');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

const req = { query: { search: 'Fast' }, params: { id: '2' }, user: { id: 1 } };

const handlers = [
    ['listBusinesses', listBusinesses, 'searchBusinesses'],
    ['listFollowing', listFollowing, 'getFollowedBusinesses'],
    ['handleFollow', handleFollow, 'followBusiness'],
    ['handleUnfollow', handleUnfollow, 'unfollowBusiness'],
];

describe('businessController error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test.each(handlers)('%s sends a 500 for an unexpected error', async (name, handler, serviceMethod) => {
        jest.spyOn(businessService, serviceMethod).mockRejectedValue(new Error('database crashed'));
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Something went wrong. Please try again.' });
    });

    test.each([
        ['handleFollow', handleFollow, 'followBusiness'],
        ['handleUnfollow', handleUnfollow, 'unfollowBusiness'],
    ])('%s rejects an ID that is not a number', async (name, handler, serviceMethod) => {
        const spy = jest.spyOn(businessService, serviceMethod);
        const res = mockResponse();

        await handler({ ...req, params: { id: 'abc' } }, res);

        expect(res.status).toHaveBeenCalledWith(400);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid ID.' });
        expect(spy).not.toHaveBeenCalled();
    });
});