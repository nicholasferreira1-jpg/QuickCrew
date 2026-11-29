const { Transaction } = require('sequelize');
const sequelize = require('../config/database');
const { Job, Claim } = require('../models');
const { canClaimSpot, getClaimStatus, getJobStatus, getWaitlistSpot, canReviewClaim, getNextInLine } = require('./claimRules');
function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function claimSpot(jobId, workerName) {
    return sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async (t) => {
        const job = await Job.findByPk(jobId, { transaction: t, lock: t.LOCK.UPDATE });

        if (!job) {
            throw createError(404, 'Job not found.');
        }

        // Read the current claims inside the lock, so the count is always up to date

        const claims = await Claim.findAll({ where: { jobId }, order: [['createdAt', 'ASC'], ['id', 'ASC']], transaction: t });

        const ruleError = canClaimSpot(job, claims, workerName);
        if (ruleError) {
            // A missing name is a bad request (400)
            const hasName = (workerName || '').trim() !== '';
            throw createError(hasName ? 409 : 400, ruleError);
        }

        const status = getClaimStatus(job, claims);
        const claim = await Claim.create({ jobId, workerName: workerName.trim(), status }, { transaction: t });

        const allClaims = [...claims, claim];
        job.status = getJobStatus(job, allClaims);
        await job.save({ transaction: t });

        const waitlistPosition = getWaitlistSpot(allClaims, claim.workerName);

        return { claim, job, waitlistPosition };
    })
}

const reviewActions = ['approve', 'decline'];

// Owner approves or declines a worker holding a spot.
// On decline, the first worker on the waitlist moves into the spot.
async function reviewClaim(claimId, action) {
    if(!reviewActions.includes(action)) {
        throw createError(400, 'Action must be approve or decline.');
    }

    return sequelize.transaction({type: Transaction.TYPES.IMMEDIATE}, async (t) => {
        const claim = await Claim.findByPk(claimId, {transaction:t, lock: t.LOCK.UPDATE });

        if(!claim) {
            throw createError(404, 'Claim not found');
        }

        const reviewError = canReviewClaim(claim);
        if(reviewError) {
            throw createError(409, reviewError);
        }

        const job = await Job.findByPk(claim.jobId, {transaction: t, lock: t.LOCK.UPDATE});
        claim.status = action === 'approve' ? 'approved' : 'declined';
        await claim.save({transaction: t });

        let promotedClaim = null;

        if(action === 'decline') {
            const claims = await Claim.findAll({
                where: {jobId: job.id} ,
                order: [['createdAt', 'ASC'], ['id', 'ASC']],
                transaction: t,
            });

            promotedClaim = getNextInLine(claims);
            if(promotedClaim) {
                promotedClaim.status ='pending';
                await promotedClaim.save({ transaction: t });
            }
        }

        const updateClaims = await Claim.findAll({ where: {jobId: job.id}, transaction: t});
        job.status = getJobStatus(job,updateClaims);
        await job.save({transaction: t })

        return {claim, promotedClaim, job};
    })
    
}

module.exports = { claimSpot, reviewClaim };