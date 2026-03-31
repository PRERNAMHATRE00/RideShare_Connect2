import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema({
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  from: { type: String, required: true },
  to: { type: String, required: true },
  fromCoords: { lat: Number, lng: Number },
  toCoords: { lat: Number, lng: Number },
  date: { type: Date, required: true },
  time: { type: String, required: true },
  seats: { type: Number, required: true, min: 1, max: 8 },
  seatsBooked: { type: Number, default: 0 },
  price: { type: Number, required: true },
  vehicleType: { type: String, enum: ['car', 'bike'], default: 'car' },
  vehicleModel: { type: String, default: '' },
  vehicleNumber: { type: String, default: '' },
  genderPreference: { type: String, enum: ['any', 'male', 'female'], default: 'any' },
  description: { type: String, default: '' },
  status: { type: String, enum: ['active', 'completed', 'cancelled'], default: 'active' },
  distance: { type: Number, default: 0 },
  duration: { type: String, default: '' },
}, { timestamps: true });

rideSchema.virtual('seatsAvailable').get(function() {
  return this.seats - this.seatsBooked;
});

export default mongoose.model('Ride', rideSchema);
