// Business logic layer: creates and reads jobs.
// Controllers call these functions instead of talking to the database directly.
const { validateJobData } = require('./jobValidator');
const { Job, Claim } = require('../models');
const { getJobSummary } = require('./claimRules');

async function createJob(data) {
    const errors = validateJobData(data);

    if (errors.length > 0) {
        const error = new Error('Invalid job data');
        error.status = 400;
        error.details = errors;
        throw error;
    }

    return Job.create(data);
}

async function getAllJobs() {
    const jobs = await Job.findAll({
        include: [{ model: Claim, as: 'claims' }],
        order: [['date', 'ASC'], [{ model: Claim, as: 'claims'}, 'createdAt', 'ASC']]

    });

    return jobs.map(job => {
        const data = job.toJSON();
        data.summary = getJobSummary(data,data.claims);
        return data;
    })
}

module.exports = { createJob, getAllJobs };