import Message from '../models/Message.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('No token'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await User.findById(decoded.id).select('-password');
      next();
    } catch {
      next(new Error('Auth failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user?.name}`);

    // Join personal room for notifications
    socket.join(`user_${socket.user._id}`);

    socket.on('join_booking', (bookingId) => {
      socket.join(`booking_${bookingId}`);
    });

    socket.on('send_message', async ({ bookingId, text }) => {
      try {
        const msg = await Message.create({
          booking: bookingId,
          sender: socket.user._id,
          text
        });
        await msg.populate('sender', 'name avatar');
        io.to(`booking_${bookingId}`).emit('new_message', msg);
      } catch (err) {
        socket.emit('error', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user?.name}`);
    });
  });
};
