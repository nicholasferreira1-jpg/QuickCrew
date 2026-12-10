const { validateSignup } = require('../services/authValidator');

const validWorker = {
    name: 'Maria Lopez',
    email: 'maria@example.com',
    password: 'password123',
    role: 'worker',
    phone: '503-555-1234',
};

const validOwner = {
    name: 'Sam Carter',
    email: 'sam@fastmovers.com',
    password: 'password123',
    role: 'owner',
    phone: '(503) 555-9876',
    businessName: 'Fast Movers',
};

describe('validateSignup function', () => {
    test('should return an empty array for a valid worker', () => {
        expect(validateSignup(validWorker)).toEqual([]);
    });

    test('should return an empty array for a valid owner', () => {
        expect(validateSignup(validOwner)).toEqual([]);
    });

    test('should return an error when the name is missing', () => {
        const user = { ...validWorker, name: '' };
        expect(validateSignup(user)).toEqual(['Name is required.']);
    });

    test('should return an error when the email is not valid', () => {
        const user = { ...validWorker, email: 'maria.example.com' };
        expect(validateSignup(user)).toEqual(['Enter a valid email address.']);
    });

    test('should return an error when the password is too short', () => {
        const user = { ...validWorker, password: 'abc123' };
        expect(validateSignup(user)).toEqual(['Password must be at least 8 characters.']);
    });

    test('should return an error when the role is not worker or owner', () => {
        const user = { ...validWorker, role: 'admin' };
        expect(validateSignup(user)).toEqual(['Role must be worker or owner.']);
    });

    test('should return an error when the phone number is not 10 digits', () => {
        const user = { ...validWorker, phone: '555-1234' };
        expect(validateSignup(user)).toEqual(['Phone number must have 10 digits.']);
    });

    test('should return an error when an owner has no business name', () => {
        const user = { ...validOwner, businessName: '' };
        expect(validateSignup(user)).toEqual(['Business name is required for owners.']);
    });

    test('should not require a business name for workers', () => {
        const user = { ...validWorker, businessName: '' };
        expect(validateSignup(user)).toEqual([]);
    });
});