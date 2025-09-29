
const User = require('../models/User');

// Allowed fields for profile update
const ALLOWED_FIELDS = new Set([
  'name',
  'phone',
  'photo',
  'emergencyContact',
  'bloodGroup',
  'medicalConditions',
]);

exports.updateMe = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id || req.user._id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const updates = {};
    Object.keys(req.body || {}).forEach((key) => {
      if (ALLOWED_FIELDS.has(key)) {
        updates[key] = req.body[key];
      }
    });

    const updated = await User.findByIdAndUpdate(userId, updates, { new: true, runValidators: true }).select('-password');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    return res.json(updated);
  } catch (error) {
    if (error && (error.code === 11000 || error.name === 'MongoServerError')) {
      const field = error.keyPattern ? Object.keys(error.keyPattern)[0] : (error.keyValue ? Object.keys(error.keyValue)[0] : 'field');
      return res.status(400).json({ message: `${field === 'email' ? 'Email' : field === 'phone' ? 'Phone' : 'Field'} already in use` });
    }
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.uploadKYC = async (req, res) => {
  try {
    const userId = req.user && (req.user.userId || req.user.id || req.user._id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const { drivingLicense, aadhaar, vehicleNo } = req.body || {};
    const updated = await User.findByIdAndUpdate(
      userId,
      {
        ...(drivingLicense ? { drivingLicense } : {}),
        ...(aadhaar ? { aadhaar } : {}),
        ...(vehicleNo ? { vehicleNo } : {}),
        verificationStatus: 'pending',
      },
      { new: true, runValidators: true }
    ).select('-password');
    if (!updated) return res.status(404).json({ message: 'User not found' });
    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
