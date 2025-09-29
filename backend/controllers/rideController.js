// controllers/rideController.js

const Ride = require('../models/Ride');

// ========================
// Submit review after ride
exports.submitReview = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    // Ride must be completed
    if (!ride.ended && ride.status !== 'completed') {
      return res.status(400).json({ error: 'You can review only after the ride is completed.' });
    }
    const { reviewee, rating, comment } = req.body;
    const rate = Number(rating);
    if (!rate || rate < 1 || rate > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
    }
    // Reviewer must be an accepted passenger of this ride
    const isPassenger = ride.passengers.some(p => String(p) === String(req.user._id));
    if (!isPassenger) {
      return res.status(403).json({ error: 'Only passengers of this ride can submit a review.' });
    }
    // Prevent duplicate review from the same reviewer to the same reviewee for this ride
    const already = ride.reviews.some(r => String(r.reviewer) === String(req.user._id) && String(r.reviewee) === String(reviewee));
    if (already) {
      return res.status(400).json({ error: 'You have already reviewed this user for this ride.' });
    }
    ride.reviews.push({ reviewer: req.user._id, reviewee, rating: rate, comment });
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// Create payment order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { rideId, amount } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    // Only accepted passengers can pay their share
    const isAcceptedPassenger = ride.passengers.some(p => String(p) === String(req.user._id));
    if (!isAcceptedPassenger) {
      return res.status(403).json({ error: 'Only accepted passengers can create a payment order.' });
    }
    // Determine outstanding amount for this passenger (owe = pricePerSeat - success payments)
    const owes = Number(ride.pricePerSeat || 0);
    const paidSum = (ride.transactions || [])
      .filter(t => String(t.passenger) === String(req.user._id) && t.status === 'success')
      .reduce((s, t) => s + Number(t.amount || 0), 0);
    if (paidSum >= owes) {
      return res.status(400).json({ error: 'Share already paid.' });
    }
    const remaining = Math.max(0, owes - paidSum);
    // Generate mock paymentId
    const paymentId = 'pay_' + Math.random().toString(36).substr(2, 9);
    // Record a pending transaction for this passenger, force amount = remaining
    ride.transactions.push({ passenger: req.user._id, amount: remaining, paymentId, status: 'pending' });
    await ride.save();
    res.json({ paymentId, amount: remaining });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    const { rideId, paymentId, status } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    // Update transaction status
    const txn = ride.transactions.find(t => t.paymentId === paymentId);
    if (txn) txn.status = status;
    // If payment succeeded, check if all accepted passengers have fully paid their share
    if (status === 'success') {
      const accepted = (ride.passengers || []).map(p => String(p));
      const owesPer = Number(ride.pricePerSeat || 0);
      const allPaid = accepted.every(pid => {
        const paid = (ride.transactions || [])
          .filter(t => String(t.passenger) === pid && t.status === 'success')
          .reduce((s, t) => s + Number(t.amount || 0), 0);
        return paid >= owesPer;
      });
      if (allPaid) {
        ride.paymentStatus = 'paid';
        ride.fare = owesPer * accepted.length;
      }
    }
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get driver wallet/earnings
exports.getWallet = async (req, res) => {
  try {
    const rides = await Ride.find({ driver: req.user._id, paymentStatus: 'paid' });
    const total = rides.reduce((sum, r) => sum + (r.fare || 0), 0);
    res.json({ total });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// Start ride
exports.startRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can start this ride.' });
    }
    ride.started = true;
    ride.rideRoom = `ride_${ride._id}`;
    await ride.save();
    res.json({ success: true, rideRoom: ride.rideRoom });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// End ride
exports.endRide = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can complete this ride.' });
    }
    ride.ended = true;
    ride.status = 'completed';
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update driver location (for live tracking)
exports.updateDriverLocation = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can update location.' });
    }
    const { lat, lng } = req.body;
    ride.driverLocation = { lat, lng };
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Update passenger location (for live tracking)
exports.updatePassengerLocation = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    const { lat, lng } = req.body;
    if (Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    // must be a passenger of this ride
    if (!ride.passengers.some(p => String(p) === String(req.user._id))) {
      return res.status(403).json({ error: 'Only passengers of this ride can update location.' });
    }
    const idx = ride.passengerLocations.findIndex(p => String(p.passenger) === String(req.user._id));
    if (idx >= 0) {
      ride.passengerLocations[idx].lat = lat;
      ride.passengerLocations[idx].lng = lng;
      ride.passengerLocations[idx].updatedAt = new Date();
    } else {
      ride.passengerLocations.push({ passenger: req.user._id, lat, lng, updatedAt: new Date() });
    }
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get live locations (driver + passengers)
exports.getLiveLocations = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id).populate('passengerLocations.passenger', 'name _id');
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    res.json({
      driverLocation: ride.driverLocation || null,
      passengerLocations: ride.passengerLocations || [],
      started: !!ride.started,
      ended: !!ride.ended,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Driver marks arrived at pickup
exports.markArrived = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can mark arrival.' });
    }
    ride.arrivedAtPickup = new Date();
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Cost split summary for a ride
exports.getCostSplit = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('passengers', 'name _id')
      .populate('transactions.passenger', 'name _id');
    if (!ride) return res.status(404).json({ error: 'Ride not found' });

    // Authorization: driver or any passenger of this ride
    const isDriver = String(ride.driver) === String(req.user._id);
    const isPassenger = (ride.passengers || []).some(p => String(p._id || p) === String(req.user._id));
    if (!isDriver && !isPassenger) {
      return res.status(403).json({ error: 'Not authorized to view split for this ride.' });
    }

    const accepted = (ride.passengers || []).map(p => ({
      _id: String(p._id || p),
      name: p.name,
    }));
    const owes = Number(ride.pricePerSeat || 0);
    const items = accepted.map(p => {
      const paidAmount = (ride.transactions || [])
        .filter(t => String(t.passenger && (t.passenger._id || t.passenger)) === String(p._id) && t.status === 'success')
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      const due = Math.max(0, owes - paidAmount);
      return {
        passenger: { _id: p._id, name: p.name },
        owes,
        paidAmount,
        due,
        paid: paidAmount >= owes,
      };
    });
    const totalFare = owes * accepted.length;
    const totalPaid = items.reduce((s, it) => s + Math.min(owes, it.paidAmount), 0);
    const totalDue = Math.max(0, totalFare - totalPaid);
    const meItem = items.find(i => String(i.passenger._id) === String(req.user._id));
    res.json({
      pricePerSeat: owes,
      acceptedCount: accepted.length,
      items,
      totals: { totalFare, totalPaid, totalDue },
      myShare: meItem ? meItem.owes : 0,
      myPaidAmount: meItem ? meItem.paidAmount : 0,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// Passenger requests a seat
exports.requestBooking = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    // If already a passenger on this ride
    if (ride.passengers.some(p => p.toString() === req.user._id)) {
      return res.status(400).json({ error: 'Already joined' });
    }
    // Check if already requested
    if (ride.bookings.some(b => b.passenger.toString() === req.user._id)) {
      return res.status(400).json({ error: 'Already requested' });
    }
    ride.bookings.push({ passenger: req.user._id });
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Driver accepts booking
exports.acceptBooking = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can accept bookings.' });
    }
    const booking = ride.bookings.id(req.params.bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    // Ensure seats available
    if (ride.passengers.length >= ride.availableSeats) {
      return res.status(400).json({ error: 'No seats available' });
    }
    booking.status = 'accepted';
    // Avoid duplicate passenger entries
    if (!ride.passengers.some(p => p.toString() === booking.passenger.toString())) {
      ride.passengers.push(booking.passenger);
    }
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Driver rejects booking
exports.rejectBooking = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (String(ride.driver) !== String(req.user._id)) {
      return res.status(403).json({ error: 'Only the driver can reject bookings.' });
    }
    const booking = ride.bookings.id(req.params.bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    booking.status = 'rejected';
    await ride.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// Create a new ride
exports.createRide = async (req, res) => {
  try {
    // Validate/normalize time
    let time = req.body.time;
    let parsed = new Date(time);
    if (typeof time === 'string' && isNaN(parsed.getTime())) {
      // try to parse 'YYYY-MM-DD HH:mm'
      const m = /^\s*(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2})\s*$/.exec(time);
      if (m) {
        const [_, y, mo, d, h, mi] = m;
        parsed = new Date(
          Number(y),
          Number(mo) - 1,
          Number(d),
          Number(h),
          Number(mi),
          0,
          0
        );
      }
    }
    if (isNaN(parsed.getTime())) {
      return res.status(400).json({ error: 'Invalid time format. Use YYYY-MM-DD HH:mm or ISO like 2025-09-26T10:30:00Z.' });
    }
    const ride = new Ride({
      driver: req.user._id,
      pickup: req.body.pickup,
      destination: req.body.destination,
      time: parsed,
      availableSeats: req.body.availableSeats,
      pricePerSeat: req.body.pricePerSeat,
    });
    await ride.save();
    res.status(201).json(ride);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Search rides - filter by pickup, destination, and optional time
exports.searchRides = async (req, res) => {
  try {
    const { pickup, destination, time } = req.query;
    const query = {};
    if (pickup) query.pickup = { $regex: pickup, $options: 'i' };
    if (destination) query.destination = { $regex: destination, $options: 'i' };
    if (time) {
      const dt = new Date(time);
      if (!isNaN(dt.getTime())) {
        query.time = { $gte: dt };
      }
      // If invalid, ignore time filter so we don't return empty set accidentally
    }
    query.status = 'active';
    const rides = await Ride.find(query).populate('driver', 'name vehicleNo');
    // Compute average rating per driver across all rides
    const driverIds = rides
      .map(r => r.driver && r.driver._id)
      .filter(Boolean);
    let ratingMap = new Map();
    if (driverIds.length) {
      const agg = await Ride.aggregate([
        { $match: { 'reviews.reviewee': { $in: driverIds } } },
        { $unwind: '$reviews' },
        { $match: { 'reviews.reviewee': { $in: driverIds } } },
        { $group: { _id: '$reviews.reviewee', avgRating: { $avg: '$reviews.rating' }, count: { $sum: 1 } } }
      ]);
      ratingMap = new Map(agg.map(a => [String(a._id), { avgRating: a.avgRating, count: a.count }]));
    }
    const response = rides.map(r => {
      const obj = r.toObject();
      const dId = r.driver?._id ? String(r.driver._id) : null;
      const rt = dId ? ratingMap.get(dId) : null;
      return { ...obj, driverAvgRating: rt?.avgRating || null, driverRatingCount: rt?.count || 0 };
    });
    res.json(response);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get ride details
exports.getRideDetails = async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('driver', 'name vehicleNo _id')
      .populate('passengers', 'name _id')
      .populate('bookings.passenger', 'name _id');
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    // Compute driver's overall avg rating
    let driverAvgRating = null;
    let driverRatingCount = 0;
    if (ride.driver && ride.driver._id) {
      const agg = await Ride.aggregate([
        { $match: { 'reviews.reviewee': ride.driver._id } },
        { $unwind: '$reviews' },
        { $match: { 'reviews.reviewee': ride.driver._id } },
        { $group: { _id: '$reviews.reviewee', avgRating: { $avg: '$reviews.rating' }, count: { $sum: 1 } } }
      ]);
      if (agg && agg.length) {
        driverAvgRating = agg[0].avgRating;
        driverRatingCount = agg[0].count;
      }
    }
    const obj = ride.toObject();
    res.json({ ...obj, driverAvgRating, driverRatingCount });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get rides for a user
exports.getUserRides = async (req, res) => {
  try {
    const userId = req.params.id;
    const rides = await Ride.find({
      $or: [
        { driver: userId },
        { passengers: userId },
        { 'bookings.passenger': userId },
      ],
    }).sort({ createdAt: -1 });
    res.json(rides);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
// ========================
exports.joinRide = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const { rideId } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: "Ride not found" });

    // Check if already joined
    if (ride.passengers.includes(req.user._id)) {
      return res.status(400).json({ message: "Already joined this ride" });
    }

    // Check seat availability
    if (ride.passengers.length >= ride.availableSeats) {
      return res.status(400).json({ message: "No seats available" });
    }

    ride.passengers.push(req.user._id);
    await ride.save();

    res.json({ message: "Joined ride successfully", ride });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Note: Only one searchRides export; fields align with Ride model
