const express = require('express');
const router = express.Router();
const { registerUser, loginUser, logoutUser } = require('../controllers/authController');

// POST /api/register
router.post('/register', registerUser);

// POST /api/login
router.post('/login', loginUser);

router.post("/logout", logoutUser);

module.exports = router;