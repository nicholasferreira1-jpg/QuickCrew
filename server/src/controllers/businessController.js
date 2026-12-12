const businessService = require('../services/businessService');
const { sendError } = require('../utils/sendError');
const { readId } = require('../utils/readId');

async function listBusinesses(req, res) {
    try {
        res.json(await businessService.searchBusinesses(req.query.search, req.user.id));
    } catch (error) {
        sendError(res, error);
    }
}

async function listFollowing(req, res) {
    try {
        res.json(await businessService.getFollowedBusinesses(req.user.id));
    } catch (error) {
        sendError(res, error);
    }
}

async function handleFollow(req, res) {
    try {
        await businessService.followBusiness(req.user.id, readId(req));
        res.status(201).json({ message: 'Following.' });
    } catch (error) {
        sendError(res, error);
    }
}

async function handleUnfollow(req, res) {
    try {
        await businessService.unfollowBusiness(req.user.id, readId(req));
        res.json({ message: 'Unfollowed.' });
    } catch (error) {
        sendError(res, error);
    }
}

module.exports = { listBusinesses, listFollowing, handleFollow, handleUnfollow };