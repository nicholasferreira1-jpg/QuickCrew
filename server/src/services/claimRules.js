// Business logic: rules for claiming a spot on a job or joining the waitlist.
// These functions only use plain data (no database), so they are easy to unit test.

// Claims that are holding a spot. 'approved' will be used in FP-11.
const SPOT_HOLDING_STATUSES = ['pending', 'approved'];

function isHoldingSpot(claim) {
    return SPOT_HOLDING_STATUSES.includes(claim.status);
}

function countSpotsTaken(claims) {
    return claims.filter(isHoldingSpot).length;
}

// Makes names comparable: ignores capital letters and extra spaces
function normalizeName(name) {
    return (name || '').trim().toLowerCase();
}

// Decides whether a worker can claim. Returns null if allowed, or an error message.
// A full job is allowed: the worker joins the waitlist instead.
function canClaimSpot(job, claims, workerName) {    
    if(normalizeName(workerName) === '') {
        return ' Unable to claim the spot without a Name. ' ;
    }

    const alreadyClaimed = claims.some(
        claim => normalizeName(claim.workerName) === normalizeName(workerName)
    );
    if (alreadyClaimed) {
        return ' Already claimed your spot. ';
    }

    // No spots left
    // No spots left gets removed because Waitlist option is being added.
    // if (claims.length >= job.spotsNeeded) {
    //     return ' This job is full. ';
    // }

    return null;

}

// Decides the status for a new claim: a spot if one is open, otherwise the waitlist
function getClaimStatus(job, claims) {
    return countSpotsTaken(claims) < job.spotsNeeded ? 'pending' : 'waitlisted';
}

// Returns the workers place in line
function getWaitlistSpot(claims, workerName) {
    const waitlisted = claims.filter(claim => claim.status === 'waitlisted');
    const index = waitlisted.findIndex(
        claim => normalizeName(claim.workerName) === normalizeName(workerName)
    );

    return index == -1 ? null : index + 1

}

function getJobStatus(job, claims) {
    return countSpotsTaken(claims) >= job.spotsNeeded ? 'Filled' : 'Open';
}

// Decides whether the owner can approve or decline this claim.
function canReviewClaim(claim) {
    if (claim.status === 'waitlisted') {
        return ' Only workers holding a spot can be reviewed. ';
    }

    if (claim.status !== 'pending') {
        return ' This claim has already been reviewed. '
    }

    return null;
}

// Returns the first waitlisted claim (next in line), or null if nobody is waiting.
function getNextInLine(claims) {
    return claims.find(claim => claim.status === 'waitlisted') || null;
}

module.exports = { canClaimSpot, getClaimStatus, getWaitlistSpot, getJobStatus, canReviewClaim, getNextInLine };