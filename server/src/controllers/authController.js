const authService = require('../services/authService');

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

async function signup(req, res) {
    try {
        res.status(201).json(await authService.signup(req.body));
    } catch (error) {
        sendError(res, error);
    }
}

async function login(req, res) {
    try {
        res.json(await authService.login(req.body.email, req.body.password));
    } catch (error) {
        sendError(res, error);
    }
}

async function getMe(req, res) {
    try {
        res.json({ user: await authService.getCurrentUser(req.user.id) });
    } catch (error) {
        sendError(res, error);
    }
}

module.exports = { signup, login, getMe };