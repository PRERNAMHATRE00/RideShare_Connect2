import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Car, FileText, Save } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

const Stars = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`text-xl ${i <= Math.round(rating) ? 'star-filled' : 'star-empty'}`}>★</span>
    ))}
  </div>
);

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '', phone: user?.phone || '',
    gender: user?.gender || '', bio: user?.bio || '',
    vehicleModel: user?.vehicleModel || '', vehicleNumber: user?.vehicleNumber || '',
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      updateUser(data);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <BackButton />
          {/* Avatar */}
          <div className="card p-6 mb-5 flex items-center gap-5">
            <div className="w-20 h-20 rounded-full flex items-center justify-center text-white font-black text-3xl"
              style={{ background: '#1a237e' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-black" style={{ color: '#1a237e' }}>{user?.name}</h1>
              <p className="text-sm capitalize mb-1" style={{ color: '#5c6bc0' }}>{user?.role}</p>
              <div className="flex items-center gap-2">
                <Stars rating={user?.rating || 0} />
                <span className="text-sm" style={{ color: '#9fa8da' }}>
                  {user?.rating?.toFixed(1) || '0.0'} ({user?.totalRatings || 0} reviews)
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="card p-5 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                <User size={14} style={{ color: '#2979ff' }} /> Personal Info
              </h3>
              <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Full name"
                className="input-field w-full px-4 py-3 text-sm" />
              <div className="relative">
                <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#9fa8da' }} />
                <input value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="Phone number"
                  className="input-field w-full pl-9 pr-4 py-3 text-sm" />
              </div>
              <select value={form.gender} onChange={e => set('gender', e.target.value)}
                className="input-field w-full px-4 py-3 text-sm">
                <option value="">Gender (optional)</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <div className="relative">
                <FileText size={14} className="absolute left-3 top-3" style={{ color: '#9fa8da' }} />
                <textarea value={form.bio} onChange={e => set('bio', e.target.value)} placeholder="Short bio..."
                  rows={2} className="input-field w-full pl-9 pr-4 py-3 text-sm resize-none" />
              </div>
            </div>

            {user?.role === 'driver' && (
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                  <Car size={14} style={{ color: '#2979ff' }} /> Vehicle Info
                </h3>
                <div className="relative">
                  <Car size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#9fa8da' }} />
                  <input value={form.vehicleModel} onChange={e => set('vehicleModel', e.target.value)}
                    placeholder="Vehicle model (e.g. Swift Dzire)" className="input-field w-full pl-9 pr-4 py-3 text-sm" />
                </div>
                <input value={form.vehicleNumber} onChange={e => set('vehicleNumber', e.target.value)}
                  placeholder="Vehicle number (e.g. MH12AB1234)" className="input-field w-full px-4 py-3 text-sm font-mono" />
              </div>
            )}

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <><Save size={14} /> Save Changes</>}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
