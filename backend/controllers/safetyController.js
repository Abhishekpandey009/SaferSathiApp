const User = require('../models/User');
const Ride = require('../models/Ride');

// Add/update/delete trusted contacts
exports.manageContacts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.trustedContacts = req.body.contacts;
    await user.save();
    res.json(user.trustedContacts);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Send SOS alert
exports.sendSOS = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.sosAlerts.push({ ride: req.body.rideId, message: req.body.message });
    await user.save();
    // TODO: Notify trusted contacts
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Share tracking link
exports.shareLink = async (req, res) => {
  try {
    // Generate a mock tracking link
    const link = `https://safersathi.app/track/${req.body.rideId}`;
    res.json({ link });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
