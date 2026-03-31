import express from 'express';
import Booking from '../models/Booking.js';
import Ride from '../models/Ride.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { io } from '../server.js';

const router = express.Router();

// Book a ride
router.post('/', protect, async (req, res) => {
  try {
    const { rideId, seats = 1 } = req.body;
    const ride = await Ride.findById(rideId);
    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (ride.status !== 'active') return res.status(400).json({ message: 'Ride not available' });
    if (ride.driver.toString() === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot book your own ride' });

    const available = ride.seats - ride.seatsBooked;
    if (available < seats) return res.status(400).json({ message: `Only ${available} seats left` });

    // Check duplicate booking
    const existing = await Booking.findOne({ ride: rideId, passenger: req.user._id, status: { $ne: 'cancelled' } });
    if (existing) return res.status(400).json({ message: 'Already booked this ride' });

    // Gender check
    if (ride.genderPreference !== 'any' && req.user.gender !== ride.genderPreference)
      return res.status(400).json({ message: `This ride is for ${ride.genderPreference} passengers only` });

    const booking = await Booking.create({
      ride: rideId,
      passenger: req.user._id,
      seats,
      totalAmount: ride.price * seats,
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentId: `SIM_${Date.now()}`
    });

    ride.seatsBooked += seats;
    await ride.save();

    await booking.populate([
      { path: 'ride', populate: { path: 'driver', select: 'name avatar rating vehicleModel' } },
      { path: 'passenger', select: 'name avatar rating' }
    ]);

    // Notify driver — someone booked their ride
    const driverNotif = {
      message: `🚗 ${req.user.name} booked ${seats} seat(s) on your ride from ${ride.from} to ${ride.to}`,
      read: false,
      createdAt: new Date()
    };
    await User.findByIdAndUpdate(ride.driver, { $push: { notifications: driverNotif } });
    io.to(`user_${ride.driver}`).emit('notification', driverNotif);
    io.to(`user_${ride.driver}`).emit('new_booking', { booking, passenger: req.user });

    // Notify passenger — booking confirmed
    const passengerNotif = {
      message: `✅ Your booking is confirmed! ${ride.from} → ${ride.to} on ${new Date(ride.date).toLocaleDateString('en-IN')}`,
      read: false,
      createdAt: new Date()
    };
    await User.findByIdAndUpdate(req.user._id, { $push: { notifications: passengerNotif } });
    io.to(`user_${req.user._id}`).emit('notification', passengerNotif);

    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get passenger bookings
router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ passenger: req.user._id })
      .populate({ path: 'ride', populate: { path: 'driver', select: 'name avatar rating vehicleModel vehicleNumber' } })
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get bookings for a ride (driver)
router.get('/ride/:rideId', protect, async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.rideId);
    if (ride.driver.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    const bookings = await Booking.find({ ride: req.params.rideId })
      .populate('passenger', 'name avatar rating gender phone');
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel booking
router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.passenger.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });
    if (booking.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

    booking.status = 'cancelled';
    booking.cancelReason = req.body.reason || '';
    await booking.save();

    await Ride.findByIdAndUpdate(booking.ride, { $inc: { seatsBooked: -booking.seats } });

    // Notify driver about cancellation
    const ride = await Ride.findById(booking.ride);
    if (ride) {
      const notif = {
        message: `❌ ${req.user.name} cancelled their booking on your ride from ${ride.from} to ${ride.to}`,
        read: false,
        createdAt: new Date()
      };
      await User.findByIdAndUpdate(ride.driver, { $push: { notifications: notif } });
      io.to(`user_${ride.driver}`).emit('notification', notif);
    }

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Rate after ride
router.put('/:id/rate', protect, async (req, res) => {
  try {
    const { rating, review, ratingFor } = req.body;
    const booking = await Booking.findById(req.params.id).populate('ride');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (ratingFor === 'driver' && booking.passenger.toString() === req.user._id.toString()) {
      booking.driverRating = rating;
      booking.driverReview = review;
      // Update driver avg rating
      const driver = await User.findById(booking.ride.driver);
      const newTotal = driver.totalRatings + 1;
      driver.rating = ((driver.rating * driver.totalRatings) + rating) / newTotal;
      driver.totalRatings = newTotal;
      await driver.save();
    } else if (ratingFor === 'passenger' && booking.ride.driver.toString() === req.user._id.toString()) {
      booking.passengerRating = rating;
      booking.passengerReview = review;
      const passenger = await User.findById(booking.passenger);
      const newTotal = passenger.totalRatings + 1;
      passenger.rating = ((passenger.rating * passenger.totalRatings) + rating) / newTotal;
      passenger.totalRatings = newTotal;
      await passenger.save();
    } else {
      return res.status(403).json({ message: 'Not authorized to rate' });
    }

    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
