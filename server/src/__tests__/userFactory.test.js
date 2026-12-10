const { UserFactory } = require('../models/UserFactory');

const workerData = { name: 'Maria Lopez', email: 'maria@example.com', phone: '5035551234' };
const ownerData = { name: 'Sam Carter', email: 'sam@fastmovers.com', phone: '5035559876', businessName: 'Fast Movers' };

describe('UserFactory', () => {
    test('should create a worker with the worker role', () => {
        const user = UserFactory.createUser('worker', workerData);
        expect(user.role).toBe('worker');
        expect(user.name).toBe('Maria Lopez');
    });

    test('should create an owner with the owner role and business name', () => {
        const user = UserFactory.createUser('owner', ownerData);
        expect(user.role).toBe('owner');
        expect(user.businessName).toBe('Fast Movers');
    });

    test('should let workers claim jobs but not post or review them', () => {
        const user = UserFactory.createUser('worker', workerData);
        expect(user.canClaimJobs()).toBe(true);
        expect(user.canPostJobs()).toBe(false);
        expect(user.canReviewClaims()).toBe(false);
    });

    test('should let owners post jobs and review claims but not claim jobs', () => {
        const user = UserFactory.createUser('owner', ownerData);
        expect(user.canClaimJobs()).toBe(false);
        expect(user.canPostJobs()).toBe(true);
        expect(user.canReviewClaims()).toBe(true);
    });

    test('should throw an error for an unknown user type', () => {
        expect(() => UserFactory.createUser('admin', workerData)).toThrow('Unknown user type');
    });

    test('should let workers follow businesses', () => {
        const user = UserFactory.createUser('worker', workerData);
        expect(user.canFollowBusinesses()).toBe(true);
    });

    test('should not let owners follow businesses', () => {
        const user = UserFactory.createUser('owner', ownerData);
        expect(user.canFollowBusinesses()).toBe(false);
    });
});