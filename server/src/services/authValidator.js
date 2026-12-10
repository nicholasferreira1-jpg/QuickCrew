// Business logic: checks sign-up data before an account is created.
// Returns a list of error messages. An empty list means the data is valid.

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['worker', 'owner'];

function isBlank(value) {
    return value === undefined || value === null || String(value).trim() === '';
}

// Counts only the digits, so "503-555-1234" and "(503) 555-1234" both count as 10
function countDigits(phone) {
    return String(phone || '').replace(/\D/g, '').length;
}

function validateSignup(data) {
    const errors = [];

    if (isBlank(data.name)) {
        errors.push('Name is required.');
    }

    if (!EMAIL_PATTERN.test(data.email || '')) {
        errors.push('Enter a valid email address.');
    }

    if ((data.password || '').length < 8) {
        errors.push('Password must be at least 8 characters.');
    }

    if (!ROLES.includes(data.role)) {
        errors.push('Role must be worker or owner.');
    }

    if (countDigits(data.phone) !== 10) {
        errors.push('Phone number must have 10 digits.');
    }

    if (data.role === 'owner' && isBlank(data.businessName)) {
        errors.push('Business name is required for owners.');
    }

    return errors;
}

module.exports = { validateSignup };