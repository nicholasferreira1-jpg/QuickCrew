const { getJobStatus, getSpotSummary } = require('../src/services/claimRules');

const job = { id: 1, spotsNeeded: 2 };

const fullClaims = [
    { workerName: 'Maria', status: 'pending' },
    { workerName: 'James', status: 'pending' },
];

describe('getJobStatus function', () => {
    test('should return Open when no spots are taken', () => {
        const claims = [];
        expect(getJobStatus(job, claims)).toBe('Open');
    });

    test('should return Open when one spot is taken', () => {
        const claims = [{ workerName: 'James', status: 'pending' }];
        expect(getJobStatus(job, claims)).toBe('Open');
    });

    test('should return Pending Approval when all spots are held but not approved', () => {
        expect(getJobStatus(job, fullClaims)).toBe('Pending Approval');
    });

    test('should return Pending Approval when some spots are approved and the rest are pending', () => {
        const claims = [
            { workerName: 'Maria', status: 'approved' },
            { workerName: 'James', status: 'pending' },
        ];
        expect(getJobStatus(job, claims)).toBe('Pending Approval');
    });

    test('should return Filled when all spots are approved', () => {
        const claims = [
            { workerName: 'Maria', status: 'approved' },
            { workerName: 'James', status: 'approved' },
        ];
        expect(getJobStatus(job, claims)).toBe('Filled');
    });

    test('should return Filled when all spots are approved and others are waitlisted', () => {
        const claims = [
            { workerName: 'Maria', status: 'approved' },
            { workerName: 'James', status: 'approved' },
            { workerName: 'Ana', status: 'waitlisted' },
        ];
        expect(getJobStatus(job, claims)).toBe('Filled');
    });

    test('should return Open when a declined worker leaves a spot empty', () => {
        const claims = [
            { workerName: 'Maria', status: 'declined' },
            { workerName: 'James', status: 'approved' },
        ];
        expect(getJobStatus(job, claims)).toBe('Open');
    });
});

describe('getSpotSummary function', () => {
    test('should show all spots open when there are no claims', () => {
        expect(getSpotSummary(job, [])).toEqual({ approved: 0, pending: 0, open: 2, waitlisted: 0 });
    });

    test('should count approved, pending and open spots', () => {
        const claims = [{ workerName: 'Maria', status: 'approved' }];
        expect(getSpotSummary(job, claims)).toEqual({ approved: 1, pending: 0, open: 1, waitlisted: 0 });
    });

    test('should count waitlisted workers separately from spots', () => {
        const claims = [
            { workerName: 'Maria', status: 'approved' },
            { workerName: 'James', status: 'pending' },
            { workerName: 'Ana', status: 'waitlisted' },
            { workerName: 'Leo', status: 'waitlisted' },
        ];
        expect(getSpotSummary(job, claims)).toEqual({ approved: 1, pending: 1, open: 0, waitlisted: 2 });
    });

    test('should not count declined workers', () => {
        const claims = [
            { workerName: 'Maria', status: 'declined' },
            { workerName: 'James', status: 'pending' },
        ];
        expect(getSpotSummary(job, claims)).toEqual({ approved: 0, pending: 1, open: 1, waitlisted: 0 });
    });
});