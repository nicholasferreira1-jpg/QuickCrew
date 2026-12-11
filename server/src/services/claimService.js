const { Transaction } = require('sequelize');
const sequelize = require('../config/database');
const { Job, Claim, Business } = require('../models');
const { canClaimSpot, getClaimStatus, getJobStatus, getWaitlistSpot, canReviewClaim, getNextInLine, canCancelClaim, isHoldingSpot } = require('./claimRules');
const { jobEvents, EVENTS } = require('../events/jobEvents');

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function claimSpot(jobId, worker) {
    const result = await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async (t) => {
        const job = await Job.findByPk(jobId, { transaction: t, lock: t.LOCK.UPDATE });

        if (!job) {
            throw createError(404, 'Job not found.');
        }

        // Read the current claims inside the lock, so the count is always up to date
        const claims = await Claim.findAll({ where: { jobId }, order: [['createdAt', 'ASC'], ['id', 'ASC']], transaction: t });

        const ruleError = canClaimSpot(job, claims, worker);
        if (ruleError) {
            throw createError(409, ruleError);
        }

        const status = getClaimStatus(job, claims);
        const claim = await Claim.create(
            { jobId, workerId: worker.id, workerName: worker.name, status },
            { transaction: t }
        );

        const allClaims = [...claims, claim];
        job.status = getJobStatus(job, allClaims);
        await job.save({ transaction: t });

        const waitlistPosition = getWaitlistSpot(allClaims, worker.id);
        return { claim, job, waitlistPosition };
    });

    await jobEvents.notify(EVENTS.CLAIM_CREATED, result);
    return result;
}

const reviewActions = ['approve', 'decline'];

// Owner approves or declines a worker holding a spot.
// On decline, the first worker on the waitlist moves into the spot.
async function reviewClaim(claimId, action, owner) {
    if (!reviewActions.includes(action)) {
        throw createError(400, 'Action must be approve or decline.');
    }

    const result = await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async (t) => {
        const claim = await Claim.findByPk(claimId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!claim) {
            throw createError(404, 'Claim not found.');
        }

        const job = await Job.findByPk(claim.jobId, { transaction: t, lock: t.LOCK.UPDATE });
        const business = await Business.findOne({ where: { ownerId: owner.id }, transaction: t });
        if (!business || job.businessId !== business.id) {
            throw createError(403, 'You can only review claims for your own jobs.');
        }

        const reviewError = canReviewClaim(claim);
        if (reviewError) {
            throw createError(409, reviewError);
        }

        claim.status = action === 'approve' ? 'approved' : 'declined';
        await claim.save({ transaction: t });

        let promotedClaim = null;

        if (action === 'decline') {
            const claims = await Claim.findAll({
                where: { jobId: job.id },
                order: [['createdAt', 'ASC'], ['id', 'ASC']],
                transaction: t,
            });

            promotedClaim = getNextInLine(claims);
            if (promotedClaim) {
                promotedClaim.status = 'pending';
                await promotedClaim.save({ transaction: t });
            }
        }

        const updatedClaims = await Claim.findAll({ where: { jobId: job.id }, transaction: t });
        job.status = getJobStatus(job, updatedClaims);
        await job.save({ transaction: t });

        return { claim, promotedClaim, job };
    });

    await jobEvents.notify(EVENTS.CLAIM_REVIEWED, result);
    return result;
}

async function cancelClaim(claimId, worker) {
    const result = await sequelize.transaction({ type: Transaction.TYPES.IMMEDIATE }, async (t) => {
        const claim = await Claim.findByPk(claimId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!claim) {
            throw createError(404, 'Claim not found.');
        }

        const job = await Job.findByPk(claim.jobId, { transaction: t, lock: t.LOCK.UPDATE });

        const cancelError = canCancelClaim(claim, job, worker.id);
        if (cancelError) {
            throw createError(claim.workerId === worker.id ? 409 : 403, cancelError);
        }

        const wasHoldingSpot = isHoldingSpot(claim);
        claim.status = 'cancelled';
        await claim.save({ transaction: t });

        let promotedClaim = null;

        if (wasHoldingSpot) {
            const claims = await Claim.findAll({
                where: { jobId: job.id },
                order: [['createdAt', 'ASC'], ['id', 'ASC']],
                transaction: t,
            });

            promotedClaim = getNextInLine(claims);
            if (promotedClaim) {
                promotedClaim.status = 'pending';
                await promotedClaim.save({ transaction: t });
            }
        }

        const updatedClaims = await Claim.findAll({ where: { jobId: job.id }, transaction: t });
        job.status = getJobStatus(job, updatedClaims);
        await job.save({ transaction: t });

        return { claim, promotedClaim, job, spotReopened: wasHoldingSpot && !promotedClaim };
    });

    await jobEvents.notify(EVENTS.CLAIM_CANCELLED, result);
    return result;
}

module.exports = { claimSpot, reviewClaim, cancelClaim };