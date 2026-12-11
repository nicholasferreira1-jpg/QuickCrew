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

function countByStats(claims,status) {
    return claims.filter(claim => claim.status === status).length;
}
// Makes names comparable: ignores capital letters and extra spaces
function normalizeName(name) {
    return (name || '').trim().toLowerCase();
}

// Decides whether a worker can claim. Returns null if allowed, or an error message.
// A full job is allowed: the worker joins the waitlist instead.
function canClaimSpot(job, claims, worker) {
    if (!worker || !worker.id) {
        return 'Please sign in to claim a spot.';
    }

    if (claims.some(claim => claim.workerId === worker.id && claim.status !== 'cancelled')) {
        return ' Already claimed your spot. ';
    }

    return null;
}

// Decides the status for a new claim: a spot if one is open, otherwise the waitlist
function getClaimStatus(job, claims) {
    return countSpotsTaken(claims) < job.spotsNeeded ? 'pending' : 'waitlisted';
}

// Returns the workers place in line
function getWaitlistSpot(claims, workerId) {
    const waitlisted = claims.filter(claim => claim.status === 'waitlisted');
    const index = waitlisted.findIndex(claim => claim.workerId === workerId);
    return index === -1 ? null : index + 1;
}

// Counts approved, pending, open and waitlisted spots
function getJobSummary(job, claims) {
    const approved = countByStats(claims, 'approved');
    const pending = countByStats(claims, 'pending');
    return{
        approved,
        pending,
        open: Math.max(job.spotsNeeded - approved - pending, 0),
        waitlisted: countByStats(claims, 'waitlisted'),
    }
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

// Open: at least one spot isn't held.
// Pending Approval: every spot is held, but not every worker is approved.
// Filled: every spot is held by an approved worker.
function getJobStatus(job,claims){
    if(countByStats(claims,'approved') >= job.spotsNeeded) {
        return 'Filled';
    }
    if(countSpotsTaken(claims) >= job.spotsNeeded) {
        return 'Pending Approval';
    }
    return 'Open';
}

const ACTIVE_STATUSES = ['pending', 'approved', 'waitlisted'];

function formatLocalDateTime(date) {
    const pad = number => String(number).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function canCancelClaim(claim, job, workerId, now = new Date()) {
    if (claim.workerId !== workerId) {
        return 'You can only cancel your own claim.';
    }

    if (!ACTIVE_STATUSES.includes(claim.status)) {
        return 'This claim is no longer active.';
    }

    // Compared as "YYYY-MM-DDTHH:MM" text in the server's time zone (set TZ on Render)
    if (`${job.date}T${job.startTime}` <= formatLocalDateTime(now)) {
        return 'This job has already started.';
    }

    return null;
}

module.exports = { canClaimSpot, getClaimStatus, getWaitlistSpot, getJobStatus, canReviewClaim, getNextInLine, getJobSummary, isHoldingSpot, canCancelClaim };