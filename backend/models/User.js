const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // New fields for profile
    photo: { type: String, default: "" }, // store image URL (Cloudinary/S3/local)
    role: {
      type: String,
      enum: ["user", "driver"],
      default: "user",
    },
    vehicle: {
      vehicleNumber: { type: String },
      vehicleModel: { type: String },
      capacity: { type: Number }, // seats available for passengers
    },
  },
  { timestamps: true }
);

// Add matchPassword method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);