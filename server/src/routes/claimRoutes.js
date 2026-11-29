//Routes for actions on a single claim.
const express = require('express');
const { handleReviewClaim } = require('../controllers/claimController');

const router = express.Router();
router.patch('/:id', handleReviewClaim);

module.exports = router;