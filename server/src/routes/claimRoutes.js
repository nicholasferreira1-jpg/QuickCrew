const express = require('express');
const { handleReviewClaim } = require('../controllers/claimController');
const { requireAuth, requirePermission } = require('../middleware/auth');

const router = express.Router();

router.patch('/:id', requireAuth, requirePermission('canReviewClaims'), handleReviewClaim);

module.exports = router;