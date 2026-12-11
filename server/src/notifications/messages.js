function pluralize(count, word) {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
}

function buildJobPostedMessage(job) {
    return `QuickCrew: ${job.businessName} posted ${job.title} on ${job.date} at ${job.startTime}. `
        + `$${job.payPerHour}/hour, ${pluralize(job.spotsNeeded, 'spot')} open. Open QuickCrew to claim a spot.`;
}

function buildNewClaimMessage(claim, job, waitlistPosition) {
    if (waitlistPosition) {
        return `QuickCrew: ${claim.workerName} joined the waitlist (#${waitlistPosition}) for ${job.title}.`;
    }
    return `QuickCrew: ${claim.workerName} claimed a spot on ${job.title}. Open QuickCrew to approve or decline.`;
}

function buildClaimReviewedMessage(claim, job) {
    if (claim.status === 'approved') {
        return `QuickCrew: ${job.businessName} approved you for ${job.title} on ${job.date} at ${job.startTime}. They'll contact you with details.`;
    }
    return `QuickCrew: ${job.businessName} chose someone else for ${job.title} on ${job.date}.`;
}

function buildPromotedMessage(claim, job) {
    return `QuickCrew: A spot opened up! You moved off the waitlist for ${job.title} (${job.businessName}) on ${job.date}. Waiting for the owner to approve.`;
}

function formatPhoneForSms(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length === 10 ? `+1${digits}` : null;
}

function buildCancelledMessage(claim, job) {
    return `QuickCrew: ${claim.workerName} cancelled their spot on ${job.title} (${job.date}).`;
}

function buildSpotReopenedMessage(job) {
    return `QuickCrew: A spot opened up on ${job.businessName}' ${job.title} on ${job.date} at ${job.startTime}. Open QuickCrew to claim it.`;
}

module.exports = {
    buildJobPostedMessage,
    buildNewClaimMessage,
    buildClaimReviewedMessage,
    buildPromotedMessage,
    formatPhoneForSms,
    buildCancelledMessage,
    buildSpotReopenedMessage
};