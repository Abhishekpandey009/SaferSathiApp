// controllers/rideController.js

const Ride = require('../models/Ride');

// ========================
// Add a new ride (Driver)
// ========================
exports.addRide = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const rideData = {
      ...req.body,
      driver: req.user._id
    };

    const ride = await Ride.create(rideData);

    res.status(201).json(ride);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ========================
// Get all rides (Public)
// ========================
exports.getRides = async (req, res) => {
  try {
    const rides = await Ride.find().populate('driver', 'name email phone');
    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ========================
// Passenger joins a ride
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
    if (ride.passengers.length >= ride.seatsAvailable) {
      return res.status(400).json({ message: "No seats available" });
    }

    ride.passengers.push(req.user._id);
    await ride.save();

    res.json({ message: "Joined ride successfully", ride });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ========================
// Search rides by from, to, date (Optional)
// ========================
exports.searchRides = async (req, res) => {
  try {
    const { from, to, date } = req.query;

    let filter = {};
    if (from) filter.from = { $regex: from, $options: "i" };
    if (to) filter.to = { $regex: to, $options: "i" };
    if (date) filter.date = { $eq: new Date(date) };

    const rides = await Ride.find(filter).populate('driver', 'name email phone');
    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
