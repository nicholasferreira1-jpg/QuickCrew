// Tokens are signed with this secret. Set JWT_SECRET on Render so production uses its own private value.
function getJwtSecret() {
    return process.env.JWT_SECRET || 'quickcrew-development-secret';
}

const TOKEN_LIFETIME = '7d';

module.exports = { getJwtSecret, TOKEN_LIFETIME };