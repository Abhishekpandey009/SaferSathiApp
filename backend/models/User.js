const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    // Phone is optional but must be unique if provided
    phone: { type: String, unique: true, sparse: true },

    // Profile
    photo: { type: String, default: "" },
  emergencyContact: { type: String, default: "" },
  bloodGroup: { type: String, default: "" },
  medicalConditions: { type: String, default: "" },
    role: { type: String, enum: ['driver', 'passenger'], default: 'passenger' },

    // Driver-specific fields
    drivingLicense: { type: String },
    aadhaar: { type: String },
    vehicleNo: { type: String },
    verificationStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },

    // Passenger-specific fields
    trustedContacts: [{ name: String, phone: String }],
    sosAlerts: [{
      ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride' },
      sentAt: { type: Date, default: Date.now },
      message: { type: String },
    }],
    deviceToken: { type: String },
  },
  { timestamps: true }
);


// Add matchPassword method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);