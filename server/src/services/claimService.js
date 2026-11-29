const { Transaction } = require('sequelize');
const sequelize = require('../config/database');
const { Job, Claim } = require('../models');
const { canClaimSpot, getClaimStatus, getWaitlistSpot, getJobStatus, getWaitlistSpot } = require('./claimRules');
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

        const claims = await Claim.findAll({ where: { jobId }, order: [['createAt', 'ASC'], ['id', 'ASC']], transaction: t });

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

module.exports = { claimSpot };