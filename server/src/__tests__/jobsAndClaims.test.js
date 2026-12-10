const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
require('../models');

const password = 'password123';

const owner = { name: 'Sam Carter', email: 'sam@fastmovers.com', password, role: 'owner', phone: '5035559876', businessName: 'Fast Movers' };
const otherOwner = { name: 'Lee Park', email: 'lee@quickhaul.com', password, role: 'owner', phone: '5035550000', businessName: 'Quick Haul' };
const worker = { name: 'Maria Lopez', email: 'maria@example.com', password, role: 'worker', phone: '5035551234' };

const newJob = {
    title: 'Apartment move',
    date: '2030-01-15',
    startTime: '09:00',
    hours: 4,
    location: 'Portland, OR',
    payPerHour: 20,
    spotsNeeded: 2,
};

let ownerToken;
let otherOwnerToken;
let workerToken;
let jobId;
let claimId;

async function signUp(user) {
    const response = await request(app).post('/api/auth/signup').send(user);
    return response.body.token;
}

function auth(token) {
    return { Authorization: `Bearer ${token}` };
}

beforeAll(async () => {
    await sequelize.sync({ force: true });
    ownerToken = await signUp(owner);
    otherOwnerToken = await signUp(otherOwner);
    workerToken = await signUp(worker);
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/jobs', () => {
    test('should reject a request without sign-in', async () => {
        const response = await request(app).post('/api/jobs').send(newJob);
        expect(response.status).toBe(401);
    });

    test('should not let a worker post a job', async () => {
        const response = await request(app).post('/api/jobs').set(auth(workerToken)).send(newJob);
        expect(response.status).toBe(403);
    });

    test("should let an owner post a job under their business name", async () => {
        const response = await request(app).post('/api/jobs').set(auth(ownerToken)).send(newJob);

        expect(response.status).toBe(201);
        expect(response.body.businessName).toBe('Fast Movers');
        jobId = response.body.id;
    });
});

describe('POST /api/jobs/:id/claim', () => {
    test('should not let an owner claim a spot', async () => {
        const response = await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(ownerToken));
        expect(response.status).toBe(403);
    });

    test("should let a worker claim a spot under their account name", async () => {
        const response = await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(workerToken));

        expect(response.status).toBe(201);
        expect(response.body.claim.workerName).toBe('Maria Lopez');
        expect(response.body.claim.status).toBe('pending');
        claimId = response.body.claim.id;
    });

    test('should not let the same worker claim twice', async () => {
        const response = await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(workerToken));
        expect(response.status).toBe(409);
    });
});

describe('PATCH /api/claims/:id', () => {
    test('should not let a worker review a claim', async () => {
        const response = await request(app).patch(`/api/claims/${claimId}`).set(auth(workerToken)).send({ action: 'approve' });
        expect(response.status).toBe(403);
    });

    test("should not let an owner review claims on another business's job", async () => {
        const response = await request(app).patch(`/api/claims/${claimId}`).set(auth(otherOwnerToken)).send({ action: 'approve' });

        expect(response.status).toBe(403);
        expect(response.body.error).toBe('You can only review claims for your own jobs.');
    });

    test('should let the job owner approve the worker', async () => {
        const response = await request(app).patch(`/api/claims/${claimId}`).set(auth(ownerToken)).send({ action: 'approve' });

        expect(response.status).toBe(200);
        expect(response.body.claim.status).toBe('approved');
    });
});

describe('Worker contact information', () => {
    test('should not show phone numbers in the public job list', async () => {
        const response = await request(app).get('/api/jobs');
        const claim = response.body[0].claims[0];

        expect(JSON.stringify(claim)).not.toContain(worker.phone);
    });

    test("should show an approved worker's phone number to the job owner", async () => {
        const response = await request(app).get('/api/jobs/mine').set(auth(ownerToken));
        const claim = response.body[0].claims[0];

        expect(response.status).toBe(200);
        expect(claim.worker.phone).toBe(worker.phone);
    });

    test("should only list the owner's own jobs", async () => {
        const response = await request(app).get('/api/jobs/mine').set(auth(otherOwnerToken));
        expect(response.body).toEqual([]);
    });

    test('should not let a worker use the owner job list', async () => {
        const response = await request(app).get('/api/jobs/mine').set(auth(workerToken));
        expect(response.status).toBe(403);
    });
});