const express = require('express');
const { postJob, listJobs, listMyJobs } = require('../controllers/jobController');
const { postClaim } = require('../controllers/claimController');
const { requireAuth, requirePermission } = require('../middleware/auth');

const router = express.Router();

router.get('/', listJobs);
router.get('/mine', requireAuth, requirePermission('canPostJobs'), listMyJobs);
router.post('/', requireAuth, requirePermission('canPostJobs'), postJob);
router.post('/:id/claim', requireAuth, requirePermission('canClaimJobs'), postClaim);

module.exports = router;