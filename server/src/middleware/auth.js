const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/auth');
const { UserFactory } = require('../models/UserFactory');

function requireAuth(req, res, next) {
    const [scheme, token] = (req.headers.authorization || '').split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({ error: 'Please sign in.' });
    }

    try {
        const payload = jwt.verify(token, getJwtSecret());
        req.user = UserFactory.createUser(payload.role, payload);
        next();
    } catch (error) {
        res.status(401).json({ error: 'Your session has expired. Please sign in again.' });
    }
}

// Uses the permission methods from UserFactory, such as requirePermission('canPostJobs')
function requirePermission(permission) {
    return (req, res, next) => {
        if (!req.user || !req.user[permission]()) {
            return res.status(403).json({ error: 'You do not have permission to do that.' });
        }
        next();
    };
}

module.exports = { requireAuth, requirePermission };