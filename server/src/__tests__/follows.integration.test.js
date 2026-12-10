const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
require('../models');

const password = 'password123';

const owner = { name: 'Sam Carter', email: 'sam@fastmovers.com', password, role: 'owner', phone: '5035559876', businessName: 'Fast Movers', businessType: 'Moving', location: 'Portland, OR' };
const otherOwner = { name: 'Lee Park', email: 'lee@greenyards.com', password, role: 'owner', phone: '5035550000', businessName: 'Green Yards', businessType: 'Landscaping', location: 'Salem, OR' };
const worker = { name: 'Maria Lopez', email: 'maria@example.com', password, role: 'worker', phone: '5035551234' };

let ownerToken;
let workerToken;
let fastMoversId;

async function signUp(user) {
    const response = await request(app).post('/api/auth/signup').send(user);
    return response.body;
}

function auth(token) {
    return { Authorization: `Bearer ${token}` };
}

beforeAll(async () => {
    await sequelize.sync({ force: true });
    const ownerResult = await signUp(owner);
    ownerToken = ownerResult.token;
    fastMoversId = ownerResult.user.business.id;
    await signUp(otherOwner);
    workerToken = (await signUp(worker)).token;
});

afterAll(async () => {
    await sequelize.close();
});

describe('GET /api/businesses', () => {
    test('should require sign-in', async () => {
        const response = await request(app).get('/api/businesses');
        expect(response.status).toBe(401);
    });

    test('should list every business when there is no search', async () => {
        const response = await request(app).get('/api/businesses').set(auth(workerToken));

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(2);
    });

    test('should only return businesses that match the search', async () => {
        const response = await request(app).get('/api/businesses?search=moving').set(auth(workerToken));

        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe('Fast Movers');
        expect(response.body[0].isFollowing).toBe(false);
    });
});

describe('Following a business', () => {
    test('should not let an owner follow a business', async () => {
        const response = await request(app).post(`/api/businesses/${fastMoversId}/follow`).set(auth(ownerToken));
        expect(response.status).toBe(403);
    });

    test('should let a worker follow a business', async () => {
        const response = await request(app).post(`/api/businesses/${fastMoversId}/follow`).set(auth(workerToken));
        expect(response.status).toBe(201);
    });

    test('should not let a worker follow the same business twice', async () => {
        const response = await request(app).post(`/api/businesses/${fastMoversId}/follow`).set(auth(workerToken));

        expect(response.status).toBe(409);
        expect(response.body.error).toBe('You already follow this business.');
    });

    test('should mark the business as followed in search results', async () => {
        const response = await request(app).get('/api/businesses?search=fast').set(auth(workerToken));
        expect(response.body[0].isFollowing).toBe(true);
    });

    test("should list the businesses the worker follows", async () => {
        const response = await request(app).get('/api/businesses/following').set(auth(workerToken));

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0].name).toBe('Fast Movers');
    });

    test('should return 404 for a business that does not exist', async () => {
        const response = await request(app).post('/api/businesses/999/follow').set(auth(workerToken));

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('Business not found.');
    });
});

describe('Unfollowing a business', () => {
    test('should let a worker unfollow a business', async () => {
        const response = await request(app).delete(`/api/businesses/${fastMoversId}/follow`).set(auth(workerToken));
        expect(response.status).toBe(200);
    });

    test('should return 404 when the worker does not follow the business', async () => {
        const response = await request(app).delete(`/api/businesses/${fastMoversId}/follow`).set(auth(workerToken));

        expect(response.status).toBe(404);
        expect(response.body.error).toBe('You are not following this business.');
    });

    test('should remove the business from the following list', async () => {
        const response = await request(app).get('/api/businesses/following').set(auth(workerToken));
        expect(response.body).toEqual([]);
    });
});