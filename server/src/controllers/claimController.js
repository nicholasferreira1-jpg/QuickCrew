// Controller Layer: handles claim requests and send responses.
const claimService = require('../services/claimService');

function readId(req) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        throw Object.assign(new Error('Invalid ID.'), { status: 400 });
    }
    return id;
}

async function postClaim(req, res) {
    try {
        const jobId = readId(req);
        const result = await claimService.claimSpot(jobId, req.user);
        res.status(201).json(result);

    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ error: error.message })
        }

        console.error(error);
        res.status(500).json({ error: 'Something went wrong. Please try again'});
    }
}

async function handleReviewClaim(req, res) {
    try{
        const claimId = readId(req);
        const result = await claimService.reviewClaim(claimId, req.body.action, req.user);
        res.json(result);
    }   catch (error) {
        if( error.status) {
            return res.status(error.status).json({ error: error.message});

        }
        console.error(error);
        res.status(500).json({ error: 'Something went wrong. Please try again.'});
    }

}

async function handleCancelClaim(req, res) {
    try {
        const result = await claimService.cancelClaim(readId(req), req.user);
        res.json(result);
    } catch (error) {
        if (error.status) {
            return res.status(error.status).json({ error: error.message });
        }
        console.error(error);
        res.status(500).json({ error: 'Something went wrong. Please try again.' });
    }
}

module.exports = { postClaim, handleReviewClaim, handleCancelClaim };