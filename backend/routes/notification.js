const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { saveDeviceToken, sendPush } = require('../controllers/notificationController');

// Store device token
router.post('/token', protect, saveDeviceToken);

// Send push notification (internal)
router.post('/push', sendPush);

module.exports = router;
