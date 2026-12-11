const { canClaimSpot, getClaimStatus, getWaitlistSpot, canReviewClaim, getNextInLine, canCancelClaim } = require('../services/claimRules');

const job = { id: 1, spotsNeeded: 2 };
const fullClaims = [
    { workerId: 1, workerName: 'Maria', status: 'pending' },
    { workerId: 2, workerName: 'James', status: 'pending' },
];

const ana = { id: 3, name: 'Ana' };

describe('canClaimSpot function', () => {
    test('should allow a worker to claim when no spots are taken', () => {
        expect(canClaimSpot(job, [], ana)).toBeNull();
    });

    test('should allow a worker to join the waitlist when the job is full', () => {
        expect(canClaimSpot(job, fullClaims, ana)).toBeNull();
    });

    test('should not allow the same worker to claim twice', () => {
        const maria = { id: 1, name: 'Maria' };
        expect(canClaimSpot(job, fullClaims, maria)).toBe(' Already claimed your spot. ');
    });

    test('should not allow a waitlisted worker to claim again', () => {
        const claims = [...fullClaims, { workerId: 3, workerName: 'Ana', status: 'waitlisted' }];
        expect(canClaimSpot(job, claims, ana)).toBe(' Already claimed your spot. ');
    });

    test('should treat two workers with the same name as different people', () => {
        const claims = [{ workerId: 1, workerName: 'Maria', status: 'pending' }];
        const otherMaria = { id: 4, name: 'Maria' };
        expect(canClaimSpot(job, claims, otherMaria)).toBeNull();
    });

    test('should not allow claiming without a signed-in worker', () => {
        expect(canClaimSpot(job, [], null)).toBe('Please sign in to claim a spot.');
    });
});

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
        const claims = [...fullClaims, { workerId: 3, workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistSpot(claims, 3)).toBe(1);
    });

    test('should return 2 for the second waitlisted worker', () => {
        const claims = [
            ...fullClaims,
            { workerId: 3, workerName: 'Ana', status: 'waitlisted' },
            { workerId: 4, workerName: 'Leo', status: 'waitlisted' },
        ];
        expect(getWaitlistSpot(claims, 4)).toBe(2);
    });

    test('should return null for a worker who is holding a spot', () => {
        const claims = [...fullClaims, { workerId: 3, workerName: 'Ana', status: 'waitlisted' }];
        expect(getWaitlistSpot(claims, 1)).toBeNull();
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

describe('canCancelClaim function', () => {
    const scheduledJob = { date: '2030-01-15', startTime: '09:00' };
    const dayBefore = new Date(2030, 0, 14, 12, 0);

    test('should let a worker cancel their own approved claim', () => {
        const claim = { workerId: 1, status: 'approved' };
        expect(canCancelClaim(claim, scheduledJob, 1, dayBefore)).toBeNull();
    });

    test('should let a worker cancel a pending claim', () => {
        const claim = { workerId: 1, status: 'pending' };
        expect(canCancelClaim(claim, scheduledJob, 1, dayBefore)).toBeNull();
    });

    test('should let a worker leave the waitlist', () => {
        const claim = { workerId: 1, status: 'waitlisted' };
        expect(canCancelClaim(claim, scheduledJob, 1, dayBefore)).toBeNull();
    });

    test("should not let a worker cancel someone else's claim", () => {
        const claim = { workerId: 1, status: 'approved' };
        expect(canCancelClaim(claim, scheduledJob, 2, dayBefore)).toBe('You can only cancel your own claim.');
    });

    test('should not cancel a declined claim', () => {
        const claim = { workerId: 1, status: 'declined' };
        expect(canCancelClaim(claim, scheduledJob, 1, dayBefore)).toBe('This claim is no longer active.');
    });

    test('should not cancel a claim twice', () => {
        const claim = { workerId: 1, status: 'cancelled' };
        expect(canCancelClaim(claim, scheduledJob, 1, dayBefore)).toBe('This claim is no longer active.');
    });

    test('should allow cancelling one minute before the job starts', () => {
        const claim = { workerId: 1, status: 'approved' };
        const oneMinuteBefore = new Date(2030, 0, 15, 8, 59);
        expect(canCancelClaim(claim, scheduledJob, 1, oneMinuteBefore)).toBeNull();
    });

    test('should not allow cancelling after the job has started', () => {
        const claim = { workerId: 1, status: 'approved' };
        const afterStart = new Date(2030, 0, 15, 9, 30);
        expect(canCancelClaim(claim, scheduledJob, 1, afterStart)).toBe('This job has already started.');
    });
});