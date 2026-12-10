const request = require('supertest');
const app = require('../app');
const sequelize = require('../config/database');
require('../models');

const worker = {
    name: 'Maria Lopez',
    email: 'maria@example.com',
    password: 'password123',
    role: 'worker',
    phone: '503-555-1234',
    experience: '2 years helping with moves',
};

const owner = {
    name: 'Sam Carter',
    email: 'sam@fastmovers.com',
    password: 'password123',
    role: 'owner',
    phone: '503-555-9876',
    businessName: 'Fast Movers',
    businessType: 'Moving',
    location: 'Portland, OR',
};

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe('POST /api/auth/signup', () => {
    test('should create a worker account and return a token', async () => {
        const response = await request(app).post('/api/auth/signup').send(worker);

        expect(response.status).toBe(201);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.role).toBe('worker');
        expect(response.body.user.workerProfile.experience).toBe('2 years helping with moves');
    });

    test('should create an owner account with a business', async () => {
        const response = await request(app).post('/api/auth/signup').send(owner);

        expect(response.status).toBe(201);
        expect(response.body.user.role).toBe('owner');
        expect(response.body.user.business.name).toBe('Fast Movers');
    });

    test('should never send back the password', async () => {
        const response = await request(app)
            .post('/api/auth/signup')
            .send({ ...worker, email: 'other@example.com' });

        expect(response.body.user.password).toBeUndefined();
        expect(response.body.user.passwordHash).toBeUndefined();
    });

    test('should reject an email that is already used', async () => {
        const response = await request(app).post('/api/auth/signup').send(worker);

        expect(response.status).toBe(409);
        expect(response.body.error).toBe('An account with this email already exists.');
    });

    test('should reject invalid sign-up data with validation errors', async () => {
        const response = await request(app)
            .post('/api/auth/signup')
            .send({ ...worker, email: 'new@example.com', password: 'short' });

        expect(response.status).toBe(400);
        expect(response.body.errors).toContain('Password must be at least 8 characters.');
    });
});

describe('POST /api/auth/login', () => {
    test('should sign in with the correct email and password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: worker.email, password: worker.password });

        expect(response.status).toBe(200);
        expect(response.body.token).toBeDefined();
        expect(response.body.user.name).toBe('Maria Lopez');
    });

    test('should accept the email in any capitalization', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'MARIA@example.com', password: worker.password });

        expect(response.status).toBe(200);
    });

    test('should reject a wrong password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: worker.email, password: 'wrongpassword' });

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Email or password is incorrect.');
    });

    test('should reject an email that has no account', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({ email: 'nobody@example.com', password: 'password123' });

        expect(response.status).toBe(401);
        expect(response.body.error).toBe('Email or password is incorrect.');
    });
});

describe('GET /api/auth/me', () => {
    test('should return the signed-in user when given a valid token', async () => {
        const login = await request(app)
            .post('/api/auth/login')
            .send({ email: owner.email, password: owner.password });

        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', `Bearer ${login.body.token}`);

        expect(response.status).toBe(200);
        expect(response.body.user.email).toBe(owner.email);
    });

    test('should reject a request without a token', async () => {
        const response = await request(app).get('/api/auth/me');

        expect(response.status).toBe(401);
    });

    test('should reject a fake token', async () => {
        const response = await request(app)
            .get('/api/auth/me')
            .set('Authorization', 'Bearer not-a-real-token');

        expect(response.status).toBe(401);
    });
});