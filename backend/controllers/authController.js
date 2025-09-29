// controllers/authController.js

const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "your_secret_key", {
    expiresIn: "30d",
  });
};

// @desc Register new user
// @route POST /api/auth/register
// @access Public
exports.registerUser = async (req, res) => {
  try {
    let { name, email, password, phone } = req.body || {};

    // Basic validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }

    email = String(email).toLowerCase().trim();
    if (typeof phone === 'string') phone = phone.trim();

    // Check if user exists by email
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // Optionally check phone if provided
    if (phone) {
      const phoneExists = await User.findOne({ phone });
      if (phoneExists) {
        return res.status(400).json({ message: "Phone already in use" });
      }
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      ...(phone ? { phone } : {}),
    });

    if (user) {
      return res.status(201).json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    }
    return res.status(400).json({ message: "Invalid user data" });
  } catch (error) {
    // Handle duplicate key errors gracefully
    if (error && (error.code === 11000 || error.name === 'MongoServerError')) {
      const field = error.keyPattern ? Object.keys(error.keyPattern)[0] : (error.keyValue ? Object.keys(error.keyValue)[0] : 'field');
      return res.status(400).json({ message: `${field === 'email' ? 'Email' : field === 'phone' ? 'Phone' : 'Field'} already in use` });
    }
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc Authenticate user & get token
// @route POST /api/auth/login
// @access Public
exports.loginUser = async (req, res) => {
  try {
    let { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    email = String(email).toLowerCase().trim();

    // Check user
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
      return res.json({
        _id: user.id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    }
    return res.status(401).json({ message: "Invalid email or password" });
  } catch (error) {
    return res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc Logout user (Client must delete token)
// @route POST /api/auth/logout
// @access Private
exports.logoutUser = async (req, res) => {
  try {
    // On client side, token should be deleted from storage
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
