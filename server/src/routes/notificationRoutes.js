const express = require('express');
const { listNotifications, handleMarkRead } = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, listNotifications);
router.post('/read', requireAuth, handleMarkRead);

module.exports = router;