const express = require('express');
const { listBusinesses, listFollowing, handleFollow, handleUnfollow } = require('../controllers/businessController');
const { requireAuth, requirePermission } = require('../middleware/auth');

const router = express.Router();
const canFollow = [requireAuth, requirePermission('canFollowBusinesses')];

router.get('/', requireAuth, listBusinesses);
router.get('/following', ...canFollow, listFollowing);
router.post('/:id/follow', ...canFollow, handleFollow);
router.delete('/:id/follow', ...canFollow, handleUnfollow);

module.exports = router;