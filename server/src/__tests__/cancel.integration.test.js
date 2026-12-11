const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
require('../models');

const password = 'password123';

const owner = { name: 'Sam Carter', email: 'sam@fastmovers.com', password, role: 'owner', phone: '5035559876', businessName: 'Fast Movers' };
const maria = { name: 'Maria Lopez', email: 'maria@example.com', password, role: 'worker', phone: '5035551234' };
const leo = { name: 'Leo Kim', email: 'leo@example.com', password, role: 'worker', phone: '5035554321' };

const newJob = {
    title: 'Apartment move',
    date: '2030-01-15',
    startTime: '09:00',
    hours: 4,
    location: 'Portland, OR',
    payPerHour: 20,
    spotsNeeded: 1,
};

let ownerToken;
let mariaToken;
let leoToken;
let jobId;
let mariaClaimId;
let leoClaimId;

async function signUp(user) {
    const response = await request(app).post('/api/auth/signup').send(user);
    return response.body;
}

function auth(token) {
    return { Authorization: `Bearer ${token}` };
}

async function latestNotification(token) {
    const response = await request(app).get('/api/notifications').set(auth(token));
    return response.body.notifications[0];
}

async function getJobStatus() {
    const response = await request(app).get('/api/jobs');
    return response.body.find(job => job.id === jobId).status;
}

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const ownerResult = await signUp(owner);
    ownerToken = ownerResult.token;
    mariaToken = (await signUp(maria)).token;
    leoToken = (await signUp(leo)).token;

    await request(app).post(`/api/businesses/${ownerResult.user.business.id}/follow`).set(auth(mariaToken));

    jobId = (await request(app).post('/api/jobs').set(auth(ownerToken)).send(newJob)).body.id;
    mariaClaimId = (await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(mariaToken))).body.claim.id;
    leoClaimId = (await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(leoToken))).body.claim.id;

    await request(app).patch(`/api/claims/${mariaClaimId}`).set(auth(ownerToken)).send({ action: 'approve' });
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/claims/:id/cancel', () => {
    test("should not let a worker cancel someone else's claim", async () => {
        const response = await request(app).post(`/api/claims/${mariaClaimId}/cancel`).set(auth(leoToken));

        expect(response.status).toBe(403);
        expect(response.body.error).toBe('You can only cancel your own claim.');
    });

    test('should not let an owner cancel a claim', async () => {
        const response = await request(app).post(`/api/claims/${mariaClaimId}/cancel`).set(auth(ownerToken));
        expect(response.status).toBe(403);
    });

    test('should cancel an approved claim and move the next worker up', async () => {
        const response = await request(app).post(`/api/claims/${mariaClaimId}/cancel`).set(auth(mariaToken));

        expect(response.status).toBe(200);
        expect(response.body.claim.status).toBe('cancelled');
        expect(response.body.promotedClaim.id).toBe(leoClaimId);
        expect(response.body.promotedClaim.status).toBe('pending');
    });

    test('should notify the owner and the worker who moved up', async () => {
        expect((await latestNotification(ownerToken)).message).toContain('Maria Lopez cancelled their spot');
        expect((await latestNotification(leoToken)).message).toContain('You moved off the waitlist');
    });

    test('should not cancel the same claim twice', async () => {
        const response = await request(app).post(`/api/claims/${mariaClaimId}/cancel`).set(auth(mariaToken));

        expect(response.status).toBe(409);
        expect(response.body.error).toBe('This claim is no longer active.');
    });

    test('should reopen the spot and notify followers when nobody is waiting', async () => {
        const response = await request(app).post(`/api/claims/${leoClaimId}/cancel`).set(auth(leoToken));

        expect(response.status).toBe(200);
        expect(response.body.promotedClaim).toBeNull();
        expect(await getJobStatus()).toBe('Open');
        expect((await latestNotification(mariaToken)).message).toContain('A spot opened up');
    });

    test('should let a worker who cancelled claim the job again', async () => {
        const response = await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(mariaToken));
        expect(response.status).toBe(201);
    });
});