const { canClaimSpot, getJobStatus , getClaimStatus, getWaitlistPosition} = require('../services/claimRules');

const job = { id: 1, spotsNeeded: 2 };
const fullClaims = [
    { workerName: 'Maria', status: 'pending' },
    { workerName: 'James', status: 'pending' },
];

describe('canClaimSpot function', () => {
    test('should allow a worker to claim when no spots are taken', () => {
        const claims = [];
        expect(canClaimSpot(job, claims, 'Maria')).toBeNull();
    });

    test('should not allow a worker to claim when the job is full', () => {
        const claims = [{ workerName: 'Maria'}, { workerName: 'James'}];
        expect(canClaimSpot(job, claims, 'Jude')).toBeNulll();
    });

    test('should allow a worker when there is one spot left', () => {
        expect(canClaimSpot(job, fullClaims, 'Maria')).toBeNull();
    });

    test('should not allow the same worker to claim twice', () => {
        const claims = [{ workerName: 'James'}];
        expect(canClaimSpot(job, claims, 'James')).toBe(' Already claimed your spot. ');
    });

    test('should not allow the same worker to claim twice', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(canClaimSpot(job, claims, 'Ana')).toBe(' Already claimed your spot. ');
    });

    test('should not claim worker without a name', () => {
        const claims = [{ workerName: 'James', status: 'pending' }];
        expect(canClaimSpot(job, claims, '')).toBe(' Unable to claim the spot without a Name. ');
    });

});

describe('getJobStatus function', () => {
    test('should return Open when no spots are taken', () => {
        const claims = [];
        expect(getJobStatus(job, claims)).toBe('Open');
    });

    test('should return Open when one spot is taken', () => {
        const claims = [{ workerName: 'James', status: 'pending'}];
        expect(getJobStatus(job, claims)).toBe('Open');
    });
    test('should return Filled when all spots are taken', () => {
        const claims = [{ workerName: 'Maria'}, { workerName: 'James'}];
        expect(getJobStatus(job, claims)).toBe('Filled');
    });

    test('should return Filled when all spots are taken and others are waitlisted', () => {
    const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
    expect(getJobStatus(job, claims)).toBe('Filled');
});
})

describe('getClaimStatus function', () => {
    test('should return pending when no spots are taken', () => {
        const claims = [];
        expect(getClaimStatus(job, claims)).toBe('pending');
    });

    test('should return pending when one spot is left', () => {
        const claims = [{ workerName: 'James', status: 'pending' }];
        expect(getClaimStatus(job, claims)).toBe('pending');
    });

    test('should return waitlisted when all spots are taken', () => {
        expect(getClaimStatus(job, fullClaims)).toBe('waitlisted');
    });
});

describe('getWaitlistPosition function', () => {
    test('should return 1 for the first waitlisted worker', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistPosition(claims, 'Ana')).toBe(1);
    });

    test('should return 2 for the second waitlisted worker', () => {
        const claims = [
            ...fullClaims,
            { workerName: 'Ana', status: 'waitlisted' },
            { workerName: 'Leo', status: 'waitlisted' },
        ];
        expect(getWaitlistPosition(claims, 'Leo')).toBe(2);
    });

    test('should return null for a worker who is holding a spot', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistPosition(claims, 'Maria')).toBeNull();
    });
});
