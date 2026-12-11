const { Follow, Business, User } = require('../models');
const { EVENTS } = require('../events/jobEvents');
const {
    buildJobPostedMessage,
    buildNewClaimMessage,
    buildClaimReviewedMessage,
    buildPromotedMessage,
    buildCancelledMessage,
    buildSpotReopenedMessage,
} = require('./messages');

const CONTACT_FIELDS = ['id', 'phone'];

async function findOwner(job) {
    const business = await Business.findByPk(job.businessId, {
        include: [{ model: User, as: 'owner', attributes: CONTACT_FIELDS }],
    });
    return business ? business.owner : null;
}

async function toWorker(workerId, message, job) {
    const worker = workerId ? await User.findByPk(workerId, { attributes: CONTACT_FIELDS }) : null;
    return worker ? { userId: worker.id, phone: worker.phone, message, jobId: job.id } : null;
}

async function toFollowers(job, message, excludeUserId = null) {
    const follows = await Follow.findAll({
        where: { businessId: job.businessId },
        include: [{ model: User, as: 'worker', attributes: CONTACT_FIELDS }],
    });

    return follows
        .filter(follow => follow.worker.id !== excludeUserId)
        .map(follow => ({ userId: follow.worker.id, phone: follow.worker.phone, message, jobId: job.id }));
}

async function getRecipients(eventType, data) {
    const { job } = data;

    if (eventType === EVENTS.JOB_POSTED) {
        return toFollowers(job, buildJobPostedMessage(job));
    }

    if (eventType === EVENTS.CLAIM_CREATED) {
        const owner = await findOwner(job);
        if (!owner) {
            return [];
        }
        const message = buildNewClaimMessage(data.claim, job, data.waitlistPosition);
        return [{ userId: owner.id, phone: owner.phone, message, jobId: job.id }];
    }

    if (eventType === EVENTS.CLAIM_REVIEWED) {
        const recipients = [await toWorker(data.claim.workerId, buildClaimReviewedMessage(data.claim, job), job)];
        if (data.promotedClaim) {
            recipients.push(await toWorker(data.promotedClaim.workerId, buildPromotedMessage(data.promotedClaim, job), job));
        }
        return recipients.filter(Boolean);
    }

    if (eventType === EVENTS.CLAIM_CANCELLED) {
        const recipients = [];

        const owner = await findOwner(job);
        if (owner) {
            recipients.push({ userId: owner.id, phone: owner.phone, message: buildCancelledMessage(data.claim, job), jobId: job.id });
        }

        if (data.promotedClaim) {
            recipients.push(await toWorker(data.promotedClaim.workerId, buildPromotedMessage(data.promotedClaim, job), job));
        }

        // The worker who cancelled doesn't need to hear that their own spot opened up
        if (data.spotReopened) {
            recipients.push(...await toFollowers(job, buildSpotReopenedMessage(job), data.claim.workerId));
        }

        return recipients.filter(Boolean);
    }

    return [];
}

module.exports = { getRecipients };