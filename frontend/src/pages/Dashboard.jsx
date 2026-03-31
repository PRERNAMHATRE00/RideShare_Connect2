import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car, Clock, Users, IndianRupee, MessageCircle, Star, X, Plus, Edit, Phone, User } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { connectSocket } from '../lib/socket';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

const StatusBadge = ({ status }) => {
  const cls = { confirmed: 'status-confirmed', cancelled: 'status-cancelled', completed: 'status-completed', pending: 'status-pending', active: 'status-active' };
  return <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${cls[status] || ''}`}>{status}</span>;
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [myRides, setMyRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [ratingModal, setRatingModal] = useState(null);
  const [rating, setRating] = useState(5);
  const [review, setReview] = useState('');
  const [passengersModal, setPassengersModal] = useState(null); // { rideId, passengers }
  const [editModal, setEditModal] = useState(null); // ride to edit
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [bookRes, rideRes] = await Promise.all([
          api.get('/bookings/my'),
          api.get('/rides/driver/my'),
        ]);
        setBookings(bookRes.data);
        setMyRides(rideRes.data);
      } catch { toast.error('Failed to load data'); }
      finally { setLoading(false); }
    };
    fetchData();

    // Listen for new bookings on your rides
    const socket = connectSocket();
    const handleNewBooking = ({ passenger }) => {
      toast.success(`🚗 ${passenger.name} just booked your ride!`, { duration: 6000 });
      api.get('/rides/driver/my').then(r => setMyRides(r.data)).catch(() => {});
    };
    socket.on('new_booking', handleNewBooking);
    return () => socket.off('new_booking', handleNewBooking);
  }, [user]);

  const cancelRide = async (id) => {
    if (!confirm('Cancel this ride? All bookings will be cancelled.')) return;
    try {
      await api.delete(`/rides/${id}`);
      setMyRides(r => r.map(x => x._id === id ? { ...x, status: 'cancelled' } : x));
      toast.success('Ride cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const viewPassengers = async (rideId) => {
    try {
      const { data } = await api.get(`/bookings/ride/${rideId}`);
      setPassengersModal({ rideId, passengers: data });
    } catch { toast.error('Failed to load passengers'); }
  };

  const saveEdit = async (rideId, updates) => {
    try {
      const updated = await api.put(`/rides/${rideId}`, updates);
      setMyRides(r => r.map(x => x._id === rideId ? updated.data : x));
      setEditModal(null);
      toast.success('Ride updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // Check if ride is within 30 minutes
  const canEdit = (ride) => {
    const rideTime = new Date(ride.date);
    const [h, m] = ride.time.split(':');
    rideTime.setHours(parseInt(h), parseInt(m));
    return new Date() < new Date(rideTime.getTime() - 30 * 60 * 1000);
  };

  const cancelBooking = async (id) => {    if (!confirm('Cancel this booking?')) return;
    try {
      await api.put(`/bookings/${id}/cancel`, { reason: 'User cancelled' });
      setBookings(b => b.map(x => x._id === id ? { ...x, status: 'cancelled' } : x));
      toast.success('Booking cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const submitRating = async () => {
    try {
      await api.put(`/bookings/${ratingModal.bookingId}/rate`, { rating, review, ratingFor: 'driver' });
      toast.success('Rating submitted!');
      setRatingModal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const now = new Date();
  const upcoming = bookings.filter(b => b.status === 'confirmed' && new Date(b.ride?.date) >= now);
  const past = bookings.filter(b => b.status !== 'confirmed' || new Date(b.ride?.date) < now);
  const earnings = myRides.reduce((s, r) => s + r.seatsBooked * r.price, 0);

  const stats = [
    { label: 'My Rides', value: myRides.length, icon: <Car size={18} /> },
    { label: 'Bookings', value: bookings.length, icon: <Users size={18} /> },
    { label: 'Upcoming', value: upcoming.length, icon: <Clock size={18} /> },
    { label: 'Earnings', value: `₹${earnings}`, icon: <IndianRupee size={18} /> },
  ];

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <BackButton />
          <h1 className="text-3xl font-black" style={{ color: '#1a237e' }}>Hey, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-sm capitalize" style={{ color: '#5c6bc0' }}>{user?.role} Dashboard</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card p-4">
              <div className="mb-2" style={{ color: '#2979ff' }}>{s.icon}</div>
              <p className="text-2xl font-black" style={{ color: '#1a237e' }}>{s.value}</p>
              <p className="text-xs" style={{ color: '#9fa8da' }}>{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Offered rides — everyone can offer rides */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: '#1a237e' }}>Rides I'm Offering</h2>
            <button onClick={() => navigate('/create-ride')}
              className="btn-primary px-4 py-2 rounded-xl text-sm flex items-center gap-1">
              <Plus size={14} /> Offer a Ride
            </button>
          </div>
          {loading ? <div className="text-center py-6 text-sm" style={{ color: '#9fa8da' }}>Loading...</div>
            : myRides.length === 0 ? (
              <div className="card p-6 text-center">
                <p className="text-sm mb-3" style={{ color: '#9fa8da' }}>You haven't offered any rides yet</p>
                <button onClick={() => navigate('/create-ride')} className="btn-primary px-5 py-2 rounded-xl text-sm">Offer your first ride</button>
              </div>
            ) : (
              <div className="space-y-3">
                {myRides.map((ride, i) => (
                  <motion.div key={ride._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    className="card p-4 flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-sm" style={{ color: '#1a237e' }}>{ride.from}</span>
                        <span style={{ color: '#9fa8da' }}>→</span>
                        <span className="font-semibold text-sm" style={{ color: '#1a237e' }}>{ride.to}</span>
                        <StatusBadge status={ride.status} />
                      </div>
                      <div className="flex items-center gap-3 text-xs" style={{ color: '#9fa8da' }}>
                        <span>{new Date(ride.date).toLocaleDateString('en-IN')} · {ride.time}</span>
                        <span>{ride.seatsBooked}/{ride.seats} booked</span>
                        <span style={{ color: '#2979ff' }}>₹{ride.price}/seat</span>
                      </div>
                    </div>
                    {ride.status === 'active' && (
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => viewPassengers(ride._id)}
                          className="px-3 py-1.5 rounded-lg text-xs border-2 transition-all hover:bg-blue-50 flex items-center gap-1"
                          style={{ color: '#1a237e', borderColor: '#c5cae9' }}>
                          <Users size={12} /> Passengers
                        </button>
                        {canEdit(ride) && (
                          <button onClick={() => setEditModal({ ...ride })}
                            className="px-3 py-1.5 rounded-lg text-xs border-2 transition-all hover:bg-blue-50 flex items-center gap-1"
                            style={{ color: '#2979ff', borderColor: '#c5cae9' }}>
                            <Edit size={12} /> Edit
                          </button>
                        )}
                        <button onClick={() => cancelRide(ride._id)}
                          className="px-3 py-1.5 rounded-lg text-xs border-2 transition-all hover:bg-red-50 flex items-center gap-1 shrink-0"
                          style={{ color: '#c62828', borderColor: '#ef9a9a' }}>
                          <X size={12} /> Cancel
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
        </div>

        {/* Bookings — everyone can book rides */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold" style={{ color: '#1a237e' }}>My Bookings</h2>
            <button onClick={() => navigate('/search')}
              className="btn-primary px-4 py-2 rounded-xl text-sm">
              🔍 Find a Ride
            </button>
          </div>
          <div className="flex gap-2 mb-4">
              {['upcoming', 'past'].map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all border-2"
                  style={{
                    background: tab === t ? '#1a237e' : 'white',
                    color: tab === t ? 'white' : '#1a237e',
                    borderColor: '#1a237e'
                  }}>
                  {t} ({t === 'upcoming' ? upcoming.length : past.length})
                </button>
              ))}
            </div>

            {loading ? <div className="text-center py-8 text-sm" style={{ color: '#9fa8da' }}>Loading...</div>
              : (tab === 'upcoming' ? upcoming : past).length === 0 ? (
                <div className="card p-8 text-center">
                  <p className="text-sm mb-4" style={{ color: '#9fa8da' }}>No {tab} bookings</p>
                  <button onClick={() => navigate('/search')} className="btn-primary px-6 py-2 rounded-xl text-sm">Find a ride</button>
                </div>
              ) : (
                <div className="space-y-3">
                  {(tab === 'upcoming' ? upcoming : past).map((booking, i) => (
                    <motion.div key={booking._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                      className="card p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-bold" style={{ color: '#1a237e' }}>{booking.ride?.from}</span>
                            <span style={{ color: '#9fa8da' }}>→</span>
                            <span className="font-bold" style={{ color: '#1a237e' }}>{booking.ride?.to}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs" style={{ color: '#9fa8da' }}>
                            <span>{booking.ride?.date && new Date(booking.ride.date).toLocaleDateString('en-IN')} · {booking.ride?.time}</span>
                            <span>Driver: {booking.ride?.driver?.name}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={booking.status} />
                          <span className="font-bold text-sm" style={{ color: '#2979ff' }}>₹{booking.totalAmount}</span>
                        </div>
                      </div>
                      <div className="flex gap-2 pt-3" style={{ borderTop: '1px solid #e8eaf6' }}>
                        <button onClick={() => navigate(`/chat/${booking._id}`)}
                          className="btn-outline px-3 py-1.5 rounded-lg text-xs flex items-center gap-1">
                          <MessageCircle size={12} /> Chat
                        </button>
                        {booking.status === 'confirmed' && tab === 'upcoming' && (
                          <button onClick={() => cancelBooking(booking._id)}
                            className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border-2 transition-all hover:bg-red-50"
                            style={{ color: '#c62828', borderColor: '#ef9a9a' }}>
                            <X size={12} /> Cancel
                          </button>
                        )}
                        {tab === 'past' && !booking.driverRating && booking.status === 'confirmed' && (
                          <button onClick={() => setRatingModal({ bookingId: booking._id, driverName: booking.ride?.driver?.name })}
                            className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 border-2 transition-all hover:bg-yellow-50"
                            style={{ color: '#f57f17', borderColor: '#ffe082' }}>
                            <Star size={12} /> Rate Driver
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
          </div>
      </div>

      {/* Rating Modal */}
      {ratingModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4" style={{ background: 'rgba(26,35,126,0.3)', backdropFilter: 'blur(4px)' }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-6 w-full max-w-sm">
            <h3 className="font-black mb-1" style={{ color: '#1a237e' }}>Rate {ratingModal.driverName}</h3>
            <p className="text-sm mb-4" style={{ color: '#5c6bc0' }}>How was your experience?</p>
            <div className="flex gap-2 mb-4 justify-center">
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setRating(s)}
                  className={`text-3xl transition-transform hover:scale-110 ${s <= rating ? 'star-filled' : 'star-empty'}`}>★</button>
              ))}
            </div>
            <textarea value={review} onChange={e => setReview(e.target.value)}
              placeholder="Write a review (optional)" rows={3}
              className="input-field w-full px-4 py-3 text-sm resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setRatingModal(null)} className="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={submitRating} className="btn-primary flex-1 py-2.5 rounded-xl text-sm">Submit</button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Passengers Modal */}
      {passengersModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4" style={{ background: 'rgba(26,35,126,0.3)', backdropFilter: 'blur(4px)' }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black" style={{ color: '#1a237e' }}>Passengers</h3>
              <button onClick={() => setPassengersModal(null)} style={{ color: '#9fa8da' }}><X size={16} /></button>
            </div>
            {passengersModal.passengers.length === 0 ? (
              <p className="text-sm text-center py-4" style={{ color: '#9fa8da' }}>No bookings yet</p>
            ) : (
              <div className="space-y-3">
                {passengersModal.passengers.map((b, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: '#f0f4ff' }}>
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ background: '#1a237e' }}>
                      {b.passenger?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm" style={{ color: '#1a237e' }}>{b.passenger?.name}</p>
                      <div className="flex items-center gap-3 text-xs" style={{ color: '#5c6bc0' }}>
                        {b.passenger?.phone && <span className="flex items-center gap-1"><Phone size={10} />{b.passenger.phone}</span>}
                        {b.passenger?.gender && <span className="capitalize">{b.passenger.gender}</span>}
                        <span>{b.seats} seat{b.seats > 1 ? 's' : ''}</span>
                      </div>
                    </div>
                    <StatusBadge status={b.status} />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* Edit Ride Modal */}
      {editModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 px-4" style={{ background: 'rgba(26,35,126,0.3)', backdropFilter: 'blur(4px)' }}>
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card p-6 w-full max-w-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-black" style={{ color: '#1a237e' }}>Edit Ride</h3>
              <button onClick={() => setEditModal(null)} style={{ color: '#9fa8da' }}><X size={16} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: '#5c6bc0' }}>Time</label>
                <input type="time" value={editModal.time} onChange={e => setEditModal({ ...editModal, time: e.target.value })}
                  className="input-field w-full px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: '#5c6bc0' }}>Price per seat (₹)</label>
                <input type="number" value={editModal.price} onChange={e => setEditModal({ ...editModal, price: e.target.value })}
                  className="input-field w-full px-4 py-2.5 text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium mb-1 block" style={{ color: '#5c6bc0' }}>Note</label>
                <textarea value={editModal.description} onChange={e => setEditModal({ ...editModal, description: e.target.value })}
                  rows={2} className="input-field w-full px-4 py-2.5 text-sm resize-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEditModal(null)} className="btn-outline flex-1 py-2.5 rounded-xl text-sm">Cancel</button>
              <button onClick={() => saveEdit(editModal._id, { time: editModal.time, price: editModal.price, description: editModal.description })}
                className="btn-primary flex-1 py-2.5 rounded-xl text-sm">Save</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
