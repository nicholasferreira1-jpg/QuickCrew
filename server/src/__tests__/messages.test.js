const {
    buildJobPostedMessage,
    buildNewClaimMessage,
    buildClaimReviewedMessage,
    buildPromotedMessage,
    formatPhoneForSms,
    buildCancelledMessage,
    buildSpotReopenedMessage,
} = require('../notifications/messages');

const job = {
    businessName: 'Fast Movers',
    title: 'Apartment move',
    date: '2030-01-15',
    startTime: '09:00',
    payPerHour: 20,
    spotsNeeded: 2,
};

const claim = { workerName: 'Maria Lopez' };

describe('buildJobPostedMessage', () => {
    test('should include the company, job, date, time, pay and open spots', () => {
        expect(buildJobPostedMessage(job)).toBe(
            'QuickCrew: Fast Movers posted Apartment move on 2030-01-15 at 09:00. $20/hour, 2 spots open. Open QuickCrew to claim a spot.'
        );
    });

    test('should say "spot" for a single opening', () => {
        expect(buildJobPostedMessage({ ...job, spotsNeeded: 1 })).toContain('1 spot open.');
    });
});

describe('buildNewClaimMessage', () => {
    test('should tell the owner a worker claimed a spot', () => {
        expect(buildNewClaimMessage(claim, job, null)).toBe(
            'QuickCrew: Maria Lopez claimed a spot on Apartment move. Open QuickCrew to approve or decline.'
        );
    });

    test('should tell the owner a worker joined the waitlist', () => {
        expect(buildNewClaimMessage(claim, job, 2)).toBe(
            'QuickCrew: Maria Lopez joined the waitlist (#2) for Apartment move.'
        );
    });
});

describe('buildClaimReviewedMessage', () => {
    test('should tell the worker they were approved', () => {
        expect(buildClaimReviewedMessage({ ...claim, status: 'approved' }, job)).toBe(
            "QuickCrew: Fast Movers approved you for Apartment move on 2030-01-15 at 09:00. They'll contact you with details."
        );
    });

    test('should tell the worker they were declined', () => {
        expect(buildClaimReviewedMessage({ ...claim, status: 'declined' }, job)).toBe(
            'QuickCrew: Fast Movers chose someone else for Apartment move on 2030-01-15.'
        );
    });
});

describe('buildPromotedMessage', () => {
    test('should tell the worker they moved up from the waitlist', () => {
        expect(buildPromotedMessage(claim, job)).toBe(
            'QuickCrew: A spot opened up! You moved off the waitlist for Apartment move (Fast Movers) on 2030-01-15. Waiting for the owner to approve.'
        );
    });
});

describe('formatPhoneForSms', () => {
    test('should turn a 10-digit US number into +1 format', () => {
        expect(formatPhoneForSms('503-555-1234')).toBe('+15035551234');
    });

    test('should handle parentheses and spaces', () => {
        expect(formatPhoneForSms('(503) 555 1234')).toBe('+15035551234');
    });

    test('should return null for a number that is not 10 digits', () => {
        expect(formatPhoneForSms('555-1234')).toBeNull();
    });
});

describe('buildCancelledMessage', () => {
    test('should tell the owner a worker cancelled', () => {
        expect(buildCancelledMessage(claim, job)).toBe(
            'QuickCrew: Maria Lopez cancelled their spot on Apartment move (2030-01-15).'
        );
    });
});

describe('buildSpotReopenedMessage', () => {
    test('should tell followers a spot opened up', () => {
        expect(buildSpotReopenedMessage(job)).toBe(
            "QuickCrew: A spot opened up on Fast Movers' Apartment move on 2030-01-15 at 09:00. Open QuickCrew to claim it."
        );
    });
});