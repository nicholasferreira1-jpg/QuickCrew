const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../app');
const { getJwtSecret } = require('../config/auth');

describe('Error handling', () => {
    beforeEach(() => jest.spyOn(console, 'error').mockImplementation(() => {}));
    afterEach(() => jest.restoreAllMocks());

    test('the API home route responds', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
    });

    test('an unknown route returns a 404 in JSON', async () => {
        const res = await request(app).get('/api/does-not-exist');

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: 'Route not found.' });
    });

    test('broken JSON returns a 400 instead of crashing', async () => {
        const res = await request(app)
            .post('/api/jobs')
            .set('Content-Type', 'application/json')
            .send('{"title": "Apartment move",');

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: 'Request body is not valid JSON.' });
    });

    describe('protected routes', () => {
        test('no token is rejected', async () => {
            const res = await request(app).get('/api/notifications');
            expect(res.status).toBe(401);
        });

        test('a made-up token is rejected', async () => {
            const res = await request(app)
                .get('/api/notifications')
                .set('Authorization', 'Bearer not-a-real-token');
            expect(res.status).toBe(401);
        });

        test('an expired token is rejected', async () => {
            const expired = jwt.sign({ id: 1, exp: Math.floor(Date.now() / 1000) - 60 }, getJwtSecret());

            const res = await request(app)
                .get('/api/notifications')
                .set('Authorization', `Bearer ${expired}`);
            expect(res.status).toBe(401);
        });

        test('a token signed with a different secret is rejected', async () => {
            const forged = jwt.sign({ id: 1 }, 'someone-elses-secret');

            const res = await request(app)
                .get('/api/notifications')
                .set('Authorization', `Bearer ${forged}`);
            expect(res.status).toBe(401);
        });
    });
});