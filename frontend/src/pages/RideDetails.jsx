import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Car, IndianRupee, Shield, AlertTriangle } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

const Stars = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`text-sm ${i <= Math.round(rating) ? 'star-filled' : 'star-empty'}`}>★</span>
    ))}
  </div>
);

export default function RideDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [seats, setSeats] = useState(1);

  useEffect(() => {
    api.get(`/rides/${id}`).then(r => setRide(r.data)).catch(() => toast.error('Ride not found')).finally(() => setLoading(false));
  }, [id]);

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    setBooking(true);
    try {
      await api.post('/bookings', { rideId: id, seats });
      toast.success('Ride booked successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  if (loading) return <div className="page-bg pt-20 flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#1a237e', borderTopColor: 'transparent' }} /></div>;
  if (!ride) return <div className="page-bg pt-20 flex items-center justify-center min-h-screen text-sm" style={{ color: '#9fa8da' }}>Ride not found</div>;

  const available = ride.seats - ride.seatsBooked;
  const isDriver = user?._id === ride.driver?._id;

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <BackButton />
          {/* Route card */}
          <div className="card p-6 mb-5">
            <div className="flex items-center gap-4 mb-5">
              <div className="flex flex-col items-center gap-1">
                <div className="w-3 h-3 rounded-full" style={{ background: '#2979ff' }} />
                <div className="w-0.5 h-12" style={{ background: '#c5cae9' }} />
                <div className="w-3 h-3 rounded-full" style={{ background: '#1a237e' }} />
              </div>
              <div className="flex-1">
                <div className="mb-4">
                  <p className="text-xs font-medium mb-1" style={{ color: '#9fa8da' }}>FROM</p>
                  <p className="text-2xl font-black" style={{ color: '#1a237e' }}>{ride.from}</p>
                </div>
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: '#9fa8da' }}>TO</p>
                  <p className="text-2xl font-black" style={{ color: '#1a237e' }}>{ride.to}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 font-black text-3xl" style={{ color: '#2979ff' }}>
                  <IndianRupee size={20} /><span>{ride.price}</span>
                </div>
                <p className="text-xs" style={{ color: '#9fa8da' }}>per seat</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 pt-4" style={{ borderTop: '1px solid #e8eaf6' }}>
              <div className="flex items-center gap-2 text-sm" style={{ color: '#5c6bc0' }}>
                <Clock size={14} style={{ color: '#2979ff' }} />
                {new Date(ride.date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })} · {ride.time}
              </div>
              <div className="flex items-center gap-2 text-sm" style={{ color: '#5c6bc0' }}>
                <Users size={14} style={{ color: '#2979ff' }} />
                {available} of {ride.seats} seats available
              </div>
              {ride.genderPreference !== 'any' && (
                <span className="text-xs px-2 py-1 rounded-full font-medium" style={{ background: '#ede7f6', color: '#6a1b9a' }}>
                  {ride.genderPreference === 'female' ? '👩 Women only' : '👨 Men only'}
                </span>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            <div className="md:col-span-2 space-y-4">
              {/* Driver */}
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-4" style={{ color: '#9fa8da' }}>Driver</h3>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-white font-black text-xl"
                    style={{ background: '#1a237e' }}>
                    {ride.driver?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-lg" style={{ color: '#1a237e' }}>{ride.driver?.name}</p>
                    <div className="flex items-center gap-2">
                      <Stars rating={ride.driver?.rating || 0} />
                      <span className="text-sm" style={{ color: '#9fa8da' }}>
                        {ride.driver?.rating?.toFixed(1) || '0.0'} ({ride.driver?.totalRatings || 0})
                      </span>
                    </div>
                    {ride.driver?.bio && <p className="text-sm mt-1" style={{ color: '#5c6bc0' }}>{ride.driver.bio}</p>}
                  </div>
                </div>
                {ride.driver?.vehicleModel && (
                  <div className="flex items-center gap-2 mt-4 pt-4" style={{ borderTop: '1px solid #e8eaf6' }}>
                    <Car size={14} style={{ color: '#2979ff' }} />
                    <span className="text-sm font-medium" style={{ color: '#1a237e' }}>{ride.driver.vehicleModel}</span>
                    {ride.driver?.vehicleNumber && (
                      <span className="text-xs px-2 py-0.5 rounded font-mono" style={{ background: '#e8eaf6', color: '#5c6bc0' }}>{ride.driver.vehicleNumber}</span>
                    )}
                  </div>
                )}
              </div>

              {ride.description && (
                <div className="card p-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: '#9fa8da' }}>Note from driver</h3>
                  <p className="text-sm" style={{ color: '#3949ab' }}>{ride.description}</p>
                </div>
              )}

              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: '#9fa8da' }}>Safety</h3>
                <div className="space-y-2">
                  {['Verified driver profile', 'In-app chat available', 'SOS emergency button', 'Booking confirmation sent'].map(s => (
                    <div key={s} className="flex items-center gap-2 text-sm" style={{ color: '#5c6bc0' }}>
                      <Shield size={12} style={{ color: '#43a047' }} /> {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Booking panel */}
            <div>
              {!isDriver && ride.status === 'active' && available > 0 ? (
                <div className="card p-5 sticky top-20">
                  <h3 className="font-bold mb-4" style={{ color: '#1a237e' }}>Book this ride</h3>
                  <div className="mb-4">
                    <label className="text-xs font-medium mb-2 block" style={{ color: '#5c6bc0' }}>Seats needed</label>
                    <select value={seats} onChange={e => setSeats(Number(e.target.value))}
                      className="input-field w-full px-4 py-2.5 text-sm">
                      {[...Array(Math.min(available, 4))].map((_, i) => (
                        <option key={i + 1} value={i + 1}>{i + 1} seat{i > 0 ? 's' : ''}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex justify-between text-sm mb-4 py-3" style={{ borderTop: '1px solid #e8eaf6', borderBottom: '1px solid #e8eaf6' }}>
                    <span style={{ color: '#5c6bc0' }}>Total</span>
                    <span className="font-bold" style={{ color: '#1a237e' }}>₹{ride.price * seats}</span>
                  </div>
                  <button onClick={handleBook} disabled={booking}
                    className="btn-primary w-full py-3 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
                    {booking ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : 'Book Now'}
                  </button>
                  {!user && <p className="text-xs text-center mt-2" style={{ color: '#9fa8da' }}>Login required to book</p>}
                </div>
              ) : (
                <div className="card p-5 text-center">
                  {isDriver ? (
                    <p className="text-sm" style={{ color: '#9fa8da' }}>This is your ride</p>
                  ) : available === 0 ? (
                    <div className="flex items-center gap-2 justify-center" style={{ color: '#f59e0b' }}>
                      <AlertTriangle size={16} /><span className="text-sm">Fully booked</span>
                    </div>
                  ) : (
                    <p className="text-sm" style={{ color: '#9fa8da' }}>Ride not available</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
