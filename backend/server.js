const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const rideRoutes = require('./routes/ride'); // <-- added
const safetyRoutes = require('./routes/safety');
const notificationRoutes = require('./routes/notification');
const googleRoutes = require('./routes/google');

const passport = require('./passport');
const session = require('express-session');
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(session({ secret: process.env.SESSION_SECRET || 'secret', resave: false, saveUninitialized: false }));
app.use(passport.initialize());
app.use(passport.session());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/rides', rideRoutes); // <-- added
app.use('/api/safety', safetyRoutes);
app.use('/api/notification', notificationRoutes);
app.use('/api', googleRoutes);

// Default route
app.get('/', (req, res) => {
  res.send('Backend is running 🚀');
});

// MongoDB Connection + Server Start
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => console.error('❌ MongoDB connection error:', err));
