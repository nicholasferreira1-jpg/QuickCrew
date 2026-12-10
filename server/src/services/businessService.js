const { Business, Follow } = require('../models');
const { businessMatchesSearch } = require('./followRules');

const PUBLIC_FIELDS = ['id', 'name', 'type', 'location', 'description'];

function createError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

async function getFollowedIds(workerId) {
    const follows = await Follow.findAll({ where: { workerId }, attributes: ['businessId'] });
    return new Set(follows.map(follow => follow.businessId));
}

async function searchBusinesses(searchTerm, userId) {
    const businesses = await Business.findAll({ attributes: PUBLIC_FIELDS, order: [['name', 'ASC']] });
    const followedIds = await getFollowedIds(userId);

    return businesses
        .filter(business => businessMatchesSearch(business, searchTerm))
        .map(business => ({ ...business.toJSON(), isFollowing: followedIds.has(business.id) }));
}

async function getFollowedBusinesses(workerId) {
    const follows = await Follow.findAll({
        where: { workerId },
        include: [{ model: Business, as: 'business', attributes: PUBLIC_FIELDS }],
    });

    return follows
        .map(follow => ({ ...follow.business.toJSON(), isFollowing: true }))
        .sort((a, b) => a.name.localeCompare(b.name));
}

async function followBusiness(workerId, businessId) {
    if (!(await Business.findByPk(businessId))) {
        throw createError(404, 'Business not found.');
    }

    try {
        return await Follow.create({ workerId, businessId });
    } catch (error) {
        if (error.name === 'SequelizeUniqueConstraintError') {
            throw createError(409, 'You already follow this business.');
        }
        throw error;
    }
}

async function unfollowBusiness(workerId, businessId) {
    const deletedCount = await Follow.destroy({ where: { workerId, businessId } });
    if (deletedCount === 0) {
        throw createError(404, 'You are not following this business.');
    }
}

module.exports = { searchBusinesses, getFollowedBusinesses, followBusiness, unfollowBusiness };