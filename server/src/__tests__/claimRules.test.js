const { canClaimSpot, getJobStatus, getClaimStatus, getWaitlistSpot, canReviewClaim, getNextInLine } = require('../services/claimRules');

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
        const claims = [{ workerName: 'Maria' }, { workerName: 'James' }];
        expect(canClaimSpot(job, claims, 'Jude')).toBeNull();
    });

    test('should allow a worker when there is one spot left', () => {
        const claims = [{ workerName: 'James', status: 'pending' }];
        expect(canClaimSpot(job, claims, 'Maria')).toBeNull();
    });

    test('should not allow the same worker to claim twice', () => {
        const claims = [{ workerName: 'James' }];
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
        const claims = [{ workerName: 'James', status: 'pending' }];
        expect(getJobStatus(job, claims)).toBe('Open');
    });

    test('should return Filled when all spots are taken', () => {
        expect(getJobStatus(job, fullClaims)).toBe('Filled');
    });

    test('should return Filled when all spots are taken and others are waitlisted', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(getJobStatus(job, claims)).toBe('Filled');
    });

    test('should count approved workers as filling a spot', () => {
        const claims = [
            { workerName: 'Maria', status: 'approved' },
            { workerName: 'James', status: 'pending' },
        ];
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

describe('getWaitlistSpot function', () => {
    test('should return 1 for the first waitlisted worker', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistSpot(claims, 'Ana')).toBe(1);
    });

    test('should return 2 for the second waitlisted worker', () => {
        const claims = [
            ...fullClaims,
            { workerName: 'Ana', status: 'waitlisted' },
            { workerName: 'Leo', status: 'waitlisted' },
        ];
        expect(getWaitlistSpot(claims, 'Leo')).toBe(2);
    });

    test('should return null for a worker who is holding a spot', () => {
        const claims = [...fullClaims, { workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistSpot(claims, 'Maria')).toBeNull();
    });
});

describe('canReviewClaim function', () => {
    test('should allow the owner to review a pending claim', () => {
        const claim = { workerName: 'Maria', status: 'pending' };
        expect(canReviewClaim(claim)).toBeNull();
    });

    test('should not allow the owner to review an approved claim again', () => {
        const claim = { workerName: 'Maria', status: 'approved' };
        expect(canReviewClaim(claim)).toBe(' This claim has already been reviewed. ');
    });

    test('should not allow the owner to review a declined claim again', () => {
        const claim = { workerName: 'Maria', status: 'declined' };
        expect(canReviewClaim(claim)).toBe(' This claim has already been reviewed. ');
    });

    test('should not allow the owner to review a waitlisted claim', () => {
        const claim = { workerName: 'Ana', status: 'waitlisted' };
        expect(canReviewClaim(claim)).toBe(' Only workers holding a spot can be reviewed. ');
    });

});

describe('getNextInLine function', () => {
    test('should return null when nobody is on the waitlist', () => {
        expect(getNextInLine(fullClaims)).toBeNull();
    });

    test('should return the first waitlisted worker', () => {
        const claims = [
            ...fullClaims,
            { workerName: 'Ana', status: 'waitlisted' },
            { workerName: 'Leo', status: 'waitlisted' },
        ];
        expect(getNextInLine(claims).workerName).toBe('Ana');
    });

    test('should skip declined workers and return the first waitlisted worker', () => {
        const claims = [
            { workerName: 'Maria', status: 'declined' },
            { workerName: 'James', status: 'pending' },
            { workerName: 'Ana', status: 'waitlisted' },
        ];
        expect(getNextInLine(claims).workerName).toBe('Ana');
    });
});