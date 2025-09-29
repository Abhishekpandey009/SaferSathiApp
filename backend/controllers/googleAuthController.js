const passport = require('passport');

exports.googleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

exports.googleAuthCallback = (req, res) => {
  // Successful Google login, issue JWT and redirect or respond
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Google auth failed' });
  // Issue JWT (reuse generateToken from authController)
  const { generateToken } = require('./authController');
  const token = generateToken(user._id);
  res.redirect(`/auth/google/success?token=${token}`); // Or send JSON for mobile
};
