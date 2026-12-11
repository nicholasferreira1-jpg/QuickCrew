const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
require('../models');

const password = 'password123';

const owner = { name: 'Sam Carter', email: 'sam@fastmovers.com', password, role: 'owner', phone: '5035559876', businessName: 'Fast Movers' };
const follower = { name: 'Maria Lopez', email: 'maria@example.com', password, role: 'worker', phone: '5035551234' };
const nonFollower = { name: 'Leo Kim', email: 'leo@example.com', password, role: 'worker', phone: '5035554321' };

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
let followerToken;
let nonFollowerToken;
let jobId;
let claimId;

async function signUp(user) {
    const response = await request(app).post('/api/auth/signup').send(user);
    return response.body;
}

function auth(token) {
    return { Authorization: `Bearer ${token}` };
}

async function getNotifications(token) {
    const response = await request(app).get('/api/notifications').set(auth(token));
    return response.body;
}

beforeAll(async () => {
    await sequelize.sync({ force: true });

    const ownerResult = await signUp(owner);
    ownerToken = ownerResult.token;
    followerToken = (await signUp(follower)).token;
    nonFollowerToken = (await signUp(nonFollower)).token;

    await request(app)
        .post(`/api/businesses/${ownerResult.user.business.id}/follow`)
        .set(auth(followerToken));
});

afterAll(async () => {
    await sequelize.close();
});

describe('GET /api/notifications', () => {
    test('should require sign-in', async () => {
        const response = await request(app).get('/api/notifications');
        expect(response.status).toBe(401);
    });

    test('should start with no notifications', async () => {
        const result = await getNotifications(followerToken);

        expect(result.notifications).toEqual([]);
        expect(result.unreadCount).toBe(0);
    });
});

describe('When an owner posts a job', () => {
    beforeAll(async () => {
        const response = await request(app).post('/api/jobs').set(auth(ownerToken)).send(newJob);
        jobId = response.body.id;
    });

    test('should notify workers who follow the business', async () => {
        const result = await getNotifications(followerToken);

        expect(result.unreadCount).toBe(1);
        expect(result.notifications[0].message).toContain('Fast Movers posted Apartment move');
    });

    test('should not notify workers who do not follow the business', async () => {
        const result = await getNotifications(nonFollowerToken);
        expect(result.notifications).toEqual([]);
    });
});

describe('When a worker claims a spot', () => {
    test('should notify the job owner', async () => {
        const response = await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(followerToken));
        claimId = response.body.claim.id;

        const result = await getNotifications(ownerToken);
        expect(result.notifications[0].message).toContain('Maria Lopez claimed a spot on Apartment move');
    });

    test('should tell the owner when a worker joins the waitlist', async () => {
        await request(app).post(`/api/jobs/${jobId}/claim`).set(auth(nonFollowerToken));

        const result = await getNotifications(ownerToken);
        expect(result.notifications[0].message).toContain('Leo Kim joined the waitlist (#1)');
    });
});

describe('When the owner reviews a claim', () => {
    test('should notify the declined worker and the worker who moved up', async () => {
        await request(app).patch(`/api/claims/${claimId}`).set(auth(ownerToken)).send({ action: 'decline' });

        const declined = await getNotifications(followerToken);
        expect(declined.notifications[0].message).toContain('Fast Movers chose someone else');

        const promoted = await getNotifications(nonFollowerToken);
        expect(promoted.notifications[0].message).toContain('You moved off the waitlist');
    });
});

describe('POST /api/notifications/read', () => {
    test('should mark all of the user\'s notifications as read', async () => {
        const response = await request(app).post('/api/notifications/read').set(auth(followerToken));
        expect(response.status).toBe(200);

        const result = await getNotifications(followerToken);
        expect(result.unreadCount).toBe(0);
        expect(result.notifications.length).toBeGreaterThan(0);
    });

    test('should not mark other users\' notifications as read', async () => {
        const result = await getNotifications(ownerToken);
        expect(result.unreadCount).toBeGreaterThan(0);
    });
});