const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pickup: { type: String, required: true },
  destination: { type: String, required: true },
  time: { type: Date, required: true },
  availableSeats: { type: Number, required: true },
  pricePerSeat: { type: Number, required: true },
  passengers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  bookings: [{
    passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['pending', 'accepted', 'rejected'], default: 'pending' },
    requestedAt: { type: Date, default: Date.now },
  }],
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  started: { type: Boolean, default: false },
  ended: { type: Boolean, default: false },
  driverLocation: {
    lat: { type: Number },
    lng: { type: Number }
  },
  passengerLocations: [{
    passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    lat: { type: Number },
    lng: { type: Number },
    updatedAt: { type: Date, default: Date.now },
  }],
  rideRoom: { type: String },
  arrivedAtPickup: { type: Date },
  reviews: [{
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String },
    createdAt: { type: Date, default: Date.now },
  }],
  fare: { type: Number },
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  transactions: [{
    passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    amount: { type: Number },
    paymentId: { type: String },
    status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  }],
}, { timestamps: true });

module.exports = mongoose.model('Ride', rideSchema);