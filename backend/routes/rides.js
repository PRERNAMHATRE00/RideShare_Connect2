import express from 'express';
import Ride from '../models/Ride.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Search rides — supports partial route matching
router.get('/search', async (req, res) => {
  try {
    const { from, to, date, seats = 1, gender } = req.query;

    const query = {
      status: 'active',
      $expr: { $lt: ['$seatsBooked', '$seats'] }
    };

    // Match pickup strictly
    if (from) query.from = { $regex: from.trim(), $options: 'i' };

    // Don't filter by 'to' in DB — handle it in JS for partial route matching
    if (date) {
      const d = new Date(date);
      query.date = {
        $gte: new Date(new Date(d).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(d).setHours(23, 59, 59, 999))
      };
    }
    if (gender && gender !== 'any') query.genderPreference = { $in: ['any', gender] };

    const rides = await Ride.find(query)
      .populate('driver', 'name avatar rating totalRatings gender vehicleModel vehicleNumber')
      .sort({ date: 1 });

    let filtered = rides.filter(r => r.seats - r.seatsBooked >= parseInt(seats));

    // Partial route matching: show rides where passenger's 'to' is along the route
    // Exact match (Vasai→Nirmal) shown first, then rides going further (Vasai→Virar)
    if (to) {
      const toTrimmed = to.trim().toLowerCase();
      const exact = filtered.filter(r => r.to.toLowerCase().includes(toTrimmed));
      const alongRoute = filtered.filter(r => !r.to.toLowerCase().includes(toTrimmed));
      filtered = [...exact, ...alongRoute];
    }

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all rides (public feed)
router.get('/', async (req, res) => {
  try {
    const rides = await Ride.find({ status: 'active' })
      .populate('driver', 'name avatar rating totalRatings vehicleModel')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single ride
router.get('/:id', async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id)
      .populate('driver', 'name avatar rating totalRatings gender vehicleModel vehicleNumber phone bio');
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    res.json(ride);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create ride — any logged-in user can offer a ride
router.post('/', protect, async (req, res) => {
  try {
    const ride = await Ride.create({ ...req.body, driver: req.user._id });
    await ride.populate('driver', 'name avatar rating vehicleModel');
    res.status(201).json(ride);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update ride
router.put('/:id', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driver.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    const updated = await Ride.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('driver', 'name avatar rating vehicleModel');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel ride
router.delete('/:id', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.driver.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });
    ride.status = 'cancelled';
    await ride.save();
    // Cancel all bookings
    await Booking.updateMany({ ride: ride._id, status: 'confirmed' }, { status: 'cancelled' });
    res.json({ message: 'Ride cancelled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Driver's rides
router.get('/driver/my', protect, async (req, res) => {
  try {
    const rides = await Ride.find({ driver: req.user._id }).sort({ createdAt: -1 });
    res.json(rides);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
