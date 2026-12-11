const jobService = require('../services/jobService');
const { sendError } = require('../utils/sendError');

function sendError(res, error) {
    if (error.status) {
        const body = { error: error.message };
        if (error.details) {
            body.errors = error.details;
        }
        return res.status(error.status).json(body);
    }
    console.error(error);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
}

async function postJob(req, res) {
    try {
        res.status(201).json(await jobService.createJob(req.body, req.user.id));
    } catch (error) {
        sendError(res, error);
    }
}

async function listJobs(req, res) {
    try {
        res.json(await jobService.getAllJobs());
    } catch (error) {
        sendError(res, error);
    }
}

async function listMyJobs(req, res) {
    try {
        res.json(await jobService.getJobsForOwner(req.user.id));
    } catch (error) {
        sendError(res, error);
    }
}

module.exports = { postJob, listJobs, listMyJobs };