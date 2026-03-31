import express from 'express';
import User from '../models/User.js';
import Ride from '../models/Ride.js';
import Booking from '../models/Booking.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.use(protect, adminOnly);

router.get('/stats', async (req, res) => {
  try {
    const [users, rides, bookings] = await Promise.all([
      User.countDocuments(),
      Ride.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' })
    ]);
    const revenue = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const recentBookings = await Booking.find()
      .populate('passenger', 'name')
      .populate({ path: 'ride', populate: { path: 'driver', select: 'name' } })
      .sort({ createdAt: -1 }).limit(10);

    res.json({
      users, rides, bookings,
      revenue: revenue[0]?.total || 0,
      recentBookings
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isActive = !user.isActive;
    await user.save();
    res.json({ isActive: user.isActive });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/rides', async (req, res) => {
  try {
    const rides = await Ride.find()
      .populate('driver', 'name email')
      .sort({ createdAt: -1 });
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('passenger', 'name email')
      .populate({ path: 'ride', populate: { path: 'driver', select: 'name' } })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Chat access is private — only driver & passenger of a booking can view messages.
// Admin cannot access chat content to protect user privacy.

export default router;
