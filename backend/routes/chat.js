import express from 'express';
import Message from '../models/Message.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get messages for a booking
router.get('/:bookingId', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId).populate('ride');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isParticipant =
      booking.passenger.toString() === req.user._id.toString() ||
      booking.ride.driver.toString() === req.user._id.toString();
    if (!isParticipant) return res.status(403).json({ message: 'Not authorized' });

    const messages = await Message.find({ booking: req.params.bookingId })
      .populate('sender', 'name avatar')
      .sort({ createdAt: 1 });

    // Mark as read
    await Message.updateMany(
      { booking: req.params.bookingId, sender: { $ne: req.user._id }, read: false },
      { read: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Send message (REST fallback)
router.post('/:bookingId', protect, async (req, res) => {
  try {
    const msg = await Message.create({
      booking: req.params.bookingId,
      sender: req.user._id,
      text: req.body.text
    });
    await msg.populate('sender', 'name avatar');
    res.status(201).json(msg);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
