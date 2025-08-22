const express = require('express');
const router = express.Router();
const { addRide, getRides, joinRide } = require('../controllers/rideController');
const protect = require('../middleware/authMiddleware');

// Driver adds a ride
router.post('/add', protect, addRide);

// Get all rides
router.get('/', getRides);

// Passenger joins a ride
router.post('/join', protect, joinRide);

module.exports = router;
