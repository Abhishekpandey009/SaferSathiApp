const express = require('express');
const router = express.Router();
const { createRide, searchRides, getRideDetails, getUserRides } = require('../controllers/rideController');
const protect = require('../middleware/authMiddleware');

// Driver adds a ride
// POST /api/rides - Create a new ride (driver)
router.post('/', protect, createRide);

// Get all rides
// GET /api/rides - Search rides (passenger)
router.get('/', searchRides);

// GET /api/users/:id/rides - Get rides for a user (must come before '/:id')
router.get('/user/:id', getUserRides);

// GET /api/rides/:id - Get ride details
router.get('/:id', getRideDetails);

module.exports = router;

// Submit review after ride
router.post('/:id/review', protect, require('../controllers/rideController').submitReview);

// Create payment order
router.post('/payments/order', protect, require('../controllers/rideController').createPaymentOrder);

// Verify payment
router.post('/payments/verify', protect, require('../controllers/rideController').verifyPayment);

// Get driver wallet/earnings
router.get('/wallet', protect, require('../controllers/rideController').getWallet);

// Start ride
router.post('/:id/start', protect, require('../controllers/rideController').startRide);

// End ride
router.post('/:id/end', protect, require('../controllers/rideController').endRide);

// Update driver location (live tracking)
router.post('/:id/location', protect, require('../controllers/rideController').updateDriverLocation);

// Update passenger location (live tracking)
router.post('/:id/passenger/location', protect, require('../controllers/rideController').updatePassengerLocation);

// Get live locations (driver + passengers)
router.get('/:id/live', protect, require('../controllers/rideController').getLiveLocations);

// Driver marks arrived
router.post('/:id/arrived', protect, require('../controllers/rideController').markArrived);

// Cost split summary
router.get('/:id/split', protect, require('../controllers/rideController').getCostSplit);

// Passenger requests a seat
router.post('/:id/request', protect, require('../controllers/rideController').requestBooking);

// Driver accepts booking
router.post('/:id/accept/:bookingId', protect, require('../controllers/rideController').acceptBooking);

// Driver rejects booking
router.post('/:id/reject/:bookingId', protect, require('../controllers/rideController').rejectBooking);
