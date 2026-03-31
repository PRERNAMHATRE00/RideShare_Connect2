import express from 'express';
import User from '../models/User.js';
import { generateToken, protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, phone, gender, vehicleModel, vehicleNumber } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, role, phone, gender, vehicleModel, vehicleNumber });
    res.status(201).json({ token: generateToken(user._id), user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid credentials' });
    if (!user.isActive) return res.status(403).json({ message: 'Account suspended' });
    res.json({ token: generateToken(user._id), user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, (req, res) => res.json(sanitize(req.user)));

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, gender, bio, vehicleModel, vehicleNumber } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, gender, bio, vehicleModel, vehicleNumber },
      { new: true }
    );
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

const sanitize = (u) => ({
  _id: u._id, name: u.name, email: u.email, role: u.role,
  phone: u.phone, gender: u.gender, avatar: u.avatar, bio: u.bio,
  vehicleModel: u.vehicleModel, vehicleNumber: u.vehicleNumber,
  rating: u.rating, totalRatings: u.totalRatings, isVerified: u.isVerified,
  notifications: u.notifications, createdAt: u.createdAt
});

export default router;
