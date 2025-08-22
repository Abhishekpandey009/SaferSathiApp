// abhishekpandey009/safersathiapp/SaferSathiApp-2f8b3d804e9cfadccf6b904e39c5d69e943f4afe/backend/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access denied. Token is missing.' });
  }

  try {
    // Correct: Use JWT_SECRET from environment variables for verification
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // The payload you signed is attached to req.user
    next();
  } catch (error) {
    res.status(400).json({ message: 'Invalid token' });
  }
};

module.exports = authMiddleware;