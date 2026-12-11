const { EventSubject } = require('./EventSubject');

const EVENTS = {
    JOB_POSTED: 'job_posted',
    CLAIM_CREATED: 'claim_created',
    CLAIM_REVIEWED: 'claim_reviewed',
    CLAIM_CANCELLED: 'claim_cancelled',

};

// One shared subject: services announce events here, and observers registered in app.js react
const jobEvents = new EventSubject();

module.exports = { jobEvents, EVENTS };