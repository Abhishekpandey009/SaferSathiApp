const express = require('express');
const router = express.Router();
const { googleAuth, googleAuthCallback } = require('../controllers/googleAuthController');

router.get('/auth/google', googleAuth);
router.get('/auth/google/callback', googleAuthCallback);

module.exports = router;
