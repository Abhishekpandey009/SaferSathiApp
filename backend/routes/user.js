const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const User = require('../models/User');
const { updateMe, uploadKYC } = require('../controllers/userController');

// GET /api/me
router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
});

// PUT /api/me (update user details/role)
router.put('/me', authMiddleware, updateMe);

// POST /api/kyc (driver KYC upload)
router.post('/kyc', authMiddleware, uploadKYC);

module.exports = router;
