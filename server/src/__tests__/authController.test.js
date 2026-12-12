const authService = require('../services/authService');
const { signup, login, getMe } = require('../controllers/authController');

function mockResponse() {
    return { status: jest.fn().mockReturnThis(), json: jest.fn() };
}

const req = { body: { email: 'maria@example.com', password: 'secret123' }, user: { id: 1 } };

const handlers = [
    ['signup', signup, 'signup'],
    ['login', login, 'login'],
    ['getMe', getMe, 'getCurrentUser'],
];

describe('authController error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test.each(handlers)('%s sends the status from a known error', async (name, handler, serviceMethod) => {
        const error = Object.assign(new Error('Invalid email or password.'), { status: 401 });
        jest.spyOn(authService, serviceMethod).mockRejectedValue(error);
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(401);
        expect(res.json).toHaveBeenCalledWith({ error: 'Invalid email or password.' });
    });

    test.each(handlers)('%s sends a 500 for an unexpected error', async (name, handler, serviceMethod) => {
        jest.spyOn(authService, serviceMethod).mockRejectedValue(new Error('database crashed'));
        const res = mockResponse();

        await handler(req, res);

        expect(res.status).toHaveBeenCalledWith(500);
        expect(res.json).toHaveBeenCalledWith({ error: 'Something went wrong. Please try again.' });
        expect(console.error).toHaveBeenCalled();
    });
});