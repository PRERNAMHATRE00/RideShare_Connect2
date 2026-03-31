import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Car, BookOpen, IndianRupee, Shield, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

const tabs = ['overview', 'users', 'rides', 'bookings'];

export default function AdminPanel() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [rides, setRides] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/stats'),
      api.get('/admin/users'),
      api.get('/admin/rides'),
      api.get('/admin/bookings'),
    ]).then(([s, u, r, b]) => {
      setStats(s.data); setUsers(u.data); setRides(r.data); setBookings(b.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      setUsers(u => u.map(x => x._id === id ? { ...x, isActive: data.isActive } : x));
      toast.success('User status updated');
    } catch { toast.error('Failed'); }
  };

  if (loading) return (
    <div className="page-bg pt-20 flex items-center justify-center min-h-screen">
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: '#1a237e', borderTopColor: 'transparent' }} />
    </div>
  );

  const thStyle = { color: '#9fa8da', borderBottom: '1px solid #e8eaf6' };
  const tdStyle = { color: '#1a237e', borderBottom: '1px solid #f0f4ff' };

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <BackButton />
          <div className="flex items-center gap-3 mb-1">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#e8eaf6' }}>
              <Shield size={16} style={{ color: '#1a237e' }} />
            </div>
            <h1 className="text-3xl font-black" style={{ color: '#1a237e' }}>Admin Panel</h1>
          </div>
          <p className="text-sm" style={{ color: '#5c6bc0' }}>Platform management & analytics</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {tabs.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className="px-4 py-2 rounded-xl text-sm font-semibold capitalize whitespace-nowrap transition-all border-2"
              style={{
                background: tab === t ? '#1a237e' : 'white',
                color: tab === t ? 'white' : '#1a237e',
                borderColor: '#1a237e'
              }}>
              {t}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && stats && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Users', value: stats.users, icon: <Users size={20} />, color: '#2979ff' },
                { label: 'Total Rides', value: stats.rides, icon: <Car size={20} />, color: '#43a047' },
                { label: 'Bookings', value: stats.bookings, icon: <BookOpen size={20} />, color: '#f57f17' },
                { label: 'Revenue', value: `₹${stats.revenue}`, icon: <IndianRupee size={20} />, color: '#7c4dff' },
              ].map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="card p-5">
                  <div className="mb-3" style={{ color: s.color }}>{s.icon}</div>
                  <p className="text-3xl font-black" style={{ color: '#1a237e' }}>{s.value}</p>
                  <p className="text-xs mt-1" style={{ color: '#9fa8da' }}>{s.label}</p>
                </motion.div>
              ))}
            </div>
            <div className="card p-5">
              <h3 className="font-bold mb-4" style={{ color: '#1a237e' }}>Recent Bookings</h3>
              <div className="space-y-2">
                {stats.recentBookings?.slice(0, 8).map((b, i) => (
                  <div key={i} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid #f0f4ff' }}>
                    <div className="text-sm">
                      <span style={{ color: '#1a237e' }}>{b.passenger?.name}</span>
                      <span className="mx-2" style={{ color: '#9fa8da' }}>booked ride by</span>
                      <span style={{ color: '#1a237e' }}>{b.ride?.driver?.name}</span>
                    </div>
                    <span className="font-semibold text-sm" style={{ color: '#2979ff' }}>₹{b.totalAmount}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users */}
        {tab === 'users' && (
          <div className="card overflow-hidden">
            <div className="p-4" style={{ borderBottom: '1px solid #e8eaf6' }}>
              <p className="text-sm" style={{ color: '#5c6bc0' }}>{users.length} total users</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {['Name', 'Email', 'Role', 'Rating', 'Status', 'Action'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase" style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map((u, i) => (
                    <motion.tr key={u._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium" style={tdStyle}>{u.name}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{u.email}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                          style={{ background: u.role === 'driver' ? '#e3f2fd' : u.role === 'admin' ? '#ede7f6' : '#f3f4f6', color: u.role === 'driver' ? '#1565c0' : u.role === 'admin' ? '#6a1b9a' : '#374151' }}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ color: '#f59e0b' }}>{u.rating?.toFixed(1) || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${u.isActive ? 'status-active' : 'status-cancelled'}`}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => toggleUser(u._id)} className="transition-colors"
                          style={{ color: u.isActive ? '#c62828' : '#2e7d32' }}>
                          {u.isActive ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Rides */}
        {tab === 'rides' && (
          <div className="card overflow-hidden">
            <div className="p-4" style={{ borderBottom: '1px solid #e8eaf6' }}>
              <p className="text-sm" style={{ color: '#5c6bc0' }}>{rides.length} total rides</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>{['Route', 'Driver', 'Date', 'Price', 'Seats', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase" style={thStyle}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {rides.map((r, i) => (
                    <motion.tr key={r._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium" style={tdStyle}>{r.from} → {r.to}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{r.driver?.name}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                      <td className="px-4 py-3 text-sm font-semibold" style={{ ...tdStyle, color: '#2979ff' }}>₹{r.price}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{r.seatsBooked}/{r.seats}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${r.status === 'active' ? 'status-active' : r.status === 'cancelled' ? 'status-cancelled' : 'status-completed'}`}>
                          {r.status}
                        </span>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Bookings */}
        {tab === 'bookings' && (
          <div className="card overflow-hidden">
            <div className="p-4" style={{ borderBottom: '1px solid #e8eaf6' }}>
              <p className="text-sm" style={{ color: '#5c6bc0' }}>{bookings.length} total bookings</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>{['Passenger', 'Route', 'Driver', 'Amount', 'Status', 'Date'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase" style={thStyle}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <motion.tr key={b._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                      className="hover:bg-blue-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium" style={tdStyle}>{b.passenger?.name}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{b.ride?.from} → {b.ride?.to}</td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{b.ride?.driver?.name}</td>
                      <td className="px-4 py-3 text-sm font-semibold" style={{ ...tdStyle, color: '#2979ff' }}>₹{b.totalAmount}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${b.status === 'confirmed' ? 'status-confirmed' : b.status === 'cancelled' ? 'status-cancelled' : 'status-completed'}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm" style={{ ...tdStyle, color: '#5c6bc0' }}>{new Date(b.createdAt).toLocaleDateString('en-IN')}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
