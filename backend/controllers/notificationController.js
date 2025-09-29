let admin = null;
try {
  // Lazy require; may fail if not installed
  // eslint-disable-next-line global-require
  admin = require('firebase-admin');
} catch (_) {
  admin = null;
}

const fs = require('fs');
const path = require('path');
const User = require('../models/User');

let initialized = false;
function ensureFCMInitialized() {
  if (!admin) return false;
  if (initialized) return true;
  try {
    if (!admin.apps || !admin.apps.length) {
      // Prefer application default credentials if available
      const saEnv = process.env.FCM_SERVICE_ACCOUNT_JSON; // optional JSON string
      if (saEnv) {
        const creds = JSON.parse(saEnv);
        admin.initializeApp({ credential: admin.credential.cert(creds) });
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
        if (fs.existsSync(credPath)) {
          const creds = JSON.parse(fs.readFileSync(credPath, 'utf8'));
          admin.initializeApp({ credential: admin.credential.cert(creds) });
        } else {
          // As a last resort, try default
          admin.initializeApp();
        }
      } else {
        // No credentials provided; skip init
        return false;
      }
    }
    initialized = true;
    return true;
  } catch (e) {
    return false;
  }
}

// Store device token
exports.saveDeviceToken = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.deviceToken = req.body.token;
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Send push notification
exports.sendPush = async (req, res) => {
  try {
    if (!ensureFCMInitialized()) {
      return res.status(501).json({ error: 'FCM not configured on server (firebase-admin missing or no credentials set).' });
    }
    const { userId, title, body } = req.body;
    const user = await User.findById(userId);
    if (!user.deviceToken) return res.status(400).json({ error: 'No device token' });
    // Send notification via FCM
    await admin.messaging().send({
      token: user.deviceToken,
      notification: { title, body }
    });
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
