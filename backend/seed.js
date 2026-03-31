import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Ride from './models/Ride.js';

dotenv.config();

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Ride.deleteMany({});

  // Create admin
  const admin = await User.create({
    name: 'Admin User', email: 'admin@rideshare.com', password: 'admin123',
    role: 'admin', isVerified: true, gender: 'male'
  });

  const driver1 = await User.create({
    name: 'Rahul Sharma', email: 'rahul@example.com', password: 'password123',
    role: 'user', phone: '9876543210', gender: 'male',
    vehicleModel: 'Swift Dzire', vehicleNumber: 'MH12AB1234',
    rating: 4.5, totalRatings: 12, isVerified: true,
    bio: 'Experienced driver. Punctual and friendly.'
  });

  const driver2 = await User.create({
    name: 'Priya Patel', email: 'priya@example.com', password: 'password123',
    role: 'user', phone: '9876543211', gender: 'female',
    vehicleModel: 'Honda City', vehicleNumber: 'GJ05CD5678',
    rating: 4.8, totalRatings: 25, isVerified: true,
    bio: 'Safe driver. Music lover. Long trips welcome!'
  });

  await User.create({
    name: 'Amit Kumar', email: 'amit@example.com', password: 'password123',
    role: 'user', phone: '9876543212', gender: 'male', isVerified: true
  });

  await User.create({
    name: 'Sneha Joshi', email: 'sneha@example.com', password: 'password123',
    role: 'user', phone: '9876543213', gender: 'female', isVerified: true
  });

  // Create rides
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter = new Date(); dayAfter.setDate(dayAfter.getDate() + 2);
  const nextWeek = new Date(); nextWeek.setDate(nextWeek.getDate() + 7);

  await Ride.create([
    { driver: driver1._id, from: 'Mumbai', to: 'Pune', date: tomorrow, time: '07:00', seats: 3, price: 350, vehicleType: 'car', vehicleModel: 'Swift Dzire', vehicleNumber: 'MH12AB1234', genderPreference: 'any', description: 'AC car. Will stop at Lonavala for 15 mins.' },
    { driver: driver1._id, from: 'Pune', to: 'Mumbai', date: dayAfter, time: '18:00', seats: 2, price: 350, vehicleType: 'car', vehicleModel: 'Swift Dzire', vehicleNumber: 'MH12AB1234', genderPreference: 'any' },
    { driver: driver2._id, from: 'Mumbai', to: 'Nashik', date: tomorrow, time: '06:30', seats: 3, price: 400, vehicleType: 'car', vehicleModel: 'Honda City', vehicleNumber: 'GJ05CD5678', genderPreference: 'female', description: 'Women only ride. Safe and comfortable.' },
    { driver: driver2._id, from: 'Delhi', to: 'Agra', date: nextWeek, time: '08:00', seats: 4, price: 280, vehicleType: 'car', vehicleModel: 'Honda City', vehicleNumber: 'GJ05CD5678', genderPreference: 'any' },
    { driver: driver1._id, from: 'Bangalore', to: 'Mysore', date: tomorrow, time: '09:00', seats: 1, price: 150, vehicleType: 'bike', vehicleModel: 'Royal Enfield', vehicleNumber: 'KA01EF9012', genderPreference: 'any' },
    { driver: driver2._id, from: 'Chennai', to: 'Pondicherry', date: dayAfter, time: '07:30', seats: 3, price: 180, vehicleType: 'car', vehicleModel: 'Honda City', vehicleNumber: 'GJ05CD5678', genderPreference: 'any' },
  ]);

  console.log('✅ Seed complete!');
  console.log('\nTest accounts:');
  console.log('Admin:     admin@rideshare.com / admin123');
  console.log('Driver 1:  rahul@example.com / password123');
  console.log('Driver 2:  priya@example.com / password123');
  console.log('Passenger: amit@example.com / password123');
  console.log('Passenger: sneha@example.com / password123');

  await mongoose.disconnect();
};

seed().catch(console.error);
