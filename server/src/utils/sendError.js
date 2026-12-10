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

module.exports = { sendError };