const jobService = require('../services/jobService');
const { sendError } = require('../utils/sendError');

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