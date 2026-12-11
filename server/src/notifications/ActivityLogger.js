class ActivityLogger {
    update(eventType, data) {
        if (process.env.NODE_ENV === 'test') {
            return;
        }

        const jobId = data.job ? data.job.id : '-';
        const claimId = data.claim ? data.claim.id : '-';
        console.log(`[${new Date().toISOString()}] ${eventType} job=${jobId} claim=${claimId}`);
    }
}

module.exports = { ActivityLogger };