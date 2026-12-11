const express = require('express');
const { handleReviewClaim, handleCancelClaim } = require('../controllers/claimController');
const { requireAuth, requirePermission } = require('../middleware/auth');

const router = express.Router();

router.patch('/:id', requireAuth, requirePermission('canReviewClaims'), handleReviewClaim);
router.post('/:id/cancel', requireAuth, requirePermission('canClaimJobs'), handleCancelClaim);

module.exports = router;