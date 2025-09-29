const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { manageContacts, sendSOS, shareLink } = require('../controllers/safetyController');

// CRUD trusted contacts
router.post('/contacts', protect, manageContacts);

// Send SOS alert
router.post('/sos', protect, sendSOS);

// Share tracking link
router.post('/sharelink', protect, shareLink);

module.exports = router;
