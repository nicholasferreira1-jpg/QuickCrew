const { Job, Claim, Business, User } = require('../models');
const { validateJobData } = require('./jobValidator');
const { getJobSummary } = require('./claimRules');
const { jobEvents, EVENTS } = require('../events/jobEvents');

function createError(status, message, details) {
    const error = new Error(message);
    error.status = status;
    error.details = details;
    return error;
}

const CLAIMS_IN_ORDER = [{ model: Claim, as: 'claims' }, 'createdAt', 'ASC'];

function withSummary(job) {
    const data = job.toJSON();
    data.summary = getJobSummary(data, data.claims);
    return data;
}

async function createJob(data, ownerId) {
    const business = await Business.findOne({ where: { ownerId } });
    if (!business) {
        throw createError(400, 'Create a business profile before posting jobs.');
    }

    const jobData = { ...data, businessId: business.id, businessName: business.name };
    const errors = validateJobData(jobData);
    if (errors.length > 0) {
        throw createError(400, 'Invalid job data', errors);
    }

    const job = await Job.create(jobData);
    await jobEvents.notify(EVENTS.JOB_POSTED, { job });
    return job;
}

async function getAllJobs() {
    const jobs = await Job.findAll({
        include: [{ model: Claim, as: 'claims' }],
        order: [['date', 'ASC'], CLAIMS_IN_ORDER],
    });
    return jobs.map(withSummary);
}

// Owners see the phone number only for workers they've approved
async function getJobsForOwner(ownerId) {
    const business = await Business.findOne({ where: { ownerId } });
    if (!business) {
        return [];
    }

    const jobs = await Job.findAll({
        where: { businessId: business.id },
        include: [{
            model: Claim,
            as: 'claims',
            include: [{ model: User, as: 'worker', attributes: ['id', 'name', 'phone'] }],
        }],
        order: [['date', 'ASC'], CLAIMS_IN_ORDER],
    });

    return jobs.map(job => {
        const data = withSummary(job);
        data.claims.forEach(claim => {
            if (claim.worker && claim.status !== 'approved') {
                delete claim.worker.phone;
            }
        });
        return data;
    });
}

module.exports = { createJob, getAllJobs, getJobsForOwner };