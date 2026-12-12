const claimService = require('../services/claimService');
const { sendError } = require('../utils/sendError');
const { readId } = require('../utils/readId');

async function postClaim(req, res) {
    try {
        res.status(201).json(await claimService.claimSpot(readId(req), req.user));
    } catch (error) {
        sendError(res, error);
    }
}

async function handleReviewClaim(req, res) {
    try {
        res.json(await claimService.reviewClaim(readId(req), req.body.action, req.user));
    } catch (error) {
        sendError(res, error);
    }
}

async function handleCancelClaim(req, res) {
    try {
        res.json(await claimService.cancelClaim(readId(req), req.user));
    } catch (error) {
        sendError(res, error);
    }
}

module.exports = { postClaim, handleReviewClaim, handleCancelClaim };