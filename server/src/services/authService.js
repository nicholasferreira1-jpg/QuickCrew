const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const sequelize = require('../config/database');
const { getJwtSecret, TOKEN_LIFETIME } = require('../config/auth');
const { User, Business, WorkerProfile } = require('../models');
const { validateSignup } = require('./authValidator');

const SALT_ROUNDS = 10;
const PROFILE_INCLUDES = [
    { model: Business, as: 'business' },
    { model: WorkerProfile, as: 'workerProfile' },
];

function createError(status, message, details) {
    const error = new Error(message);
    error.status = status;
    error.details = details;
    return error;
}

function normalizeEmail(email) {
    return (email || '').trim().toLowerCase();
}

// The token carries just enough to rebuild the user with UserFactory on each request
function createToken(user) {
    return jwt.sign(
        { id: user.id, name: user.name, role: user.role },
        getJwtSecret(),
        { expiresIn: TOKEN_LIFETIME }
    );
}

function toPublicUser(user) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        business: user.business || null,
        workerProfile: user.workerProfile || null,
    };
}

async function signup(data) {
    const errors = validateSignup(data);
    if (errors.length > 0) {
        throw createError(400, 'Invalid sign-up data', errors);
    }

    const email = normalizeEmail(data.email);
    if (await User.findOne({ where: { email } })) {
        throw createError(409, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

    // The account and its profile are saved together, so there's never a user without a profile
    const user = await sequelize.transaction(async (t) => {
        const newUser = await User.create(
            { name: data.name.trim(), email, passwordHash, role: data.role, phone: data.phone },
            { transaction: t }
        );

        if (data.role === 'owner') {
            await Business.create({
                ownerId: newUser.id,
                name: data.businessName.trim(),
                type: data.businessType,
                location: data.location,
                description: data.description,
            }, { transaction: t });
        } else {
            await WorkerProfile.create({
                userId: newUser.id,
                experience: data.experience,
                skills: data.skills,
                availability: data.availability,
            }, { transaction: t });
        }

        return newUser;
    });

    const fullUser = await User.findByPk(user.id, { include: PROFILE_INCLUDES });
    return { token: createToken(fullUser), user: toPublicUser(fullUser) };
}

async function login(email, password) {
    const user = await User.findOne({
        where: { email: normalizeEmail(email) },
        include: PROFILE_INCLUDES,
    });

    // Same message for both cases, so the response doesn't reveal which emails have accounts
    const passwordMatches = user && await bcrypt.compare(password || '', user.passwordHash);
    if (!passwordMatches) {
        throw createError(401, 'Email or password is incorrect.');
    }

    return { token: createToken(user), user: toPublicUser(user) };
}

async function getCurrentUser(userId) {
    const user = await User.findByPk(userId, { include: PROFILE_INCLUDES });
    if (!user) {
        throw createError(404, 'User not found.');
    }
    return toPublicUser(user);
}

module.exports = { signup, login, getCurrentUser };