import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', gender: ''
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register({ ...form, role: 'user' });
      toast.success(`Welcome, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-bg pt-16 flex items-center justify-center px-4 min-h-screen py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="card p-8">
          <BackButton />
          <h1 className="text-2xl font-black text-center mb-2" style={{ color: '#1a237e' }}>Create Account</h1>
          <p className="text-center text-sm mb-6" style={{ color: '#9fa8da' }}>Book rides or offer your own</p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <input placeholder="Full Name" required value={form.name} onChange={e => set('name', e.target.value)}
              className="input-field w-full px-4 py-3 text-sm" />
            <input type="email" placeholder="Email (e.g. user@gmail.com)" required
              value={form.email} onChange={e => set('email', e.target.value)}
              className="input-field w-full px-4 py-3 text-sm" />
            <input placeholder="Phone number (optional)" value={form.phone} onChange={e => set('phone', e.target.value)}
              className="input-field w-full px-4 py-3 text-sm" />
            <select value={form.gender} onChange={e => set('gender', e.target.value)} required
              className="input-field w-full px-4 py-3 text-sm">
              <option value="">Select gender *</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                placeholder="Password (min 6 characters)"
                required minLength={6}
                value={form.password}
                onChange={e => set('password', e.target.value)}
                className="input-field w-full px-4 py-3 pr-10 text-sm"
              />
              <button type="button" onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#9fa8da' }}>
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-3 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2">
              {loading
                ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : 'Sign Up'}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: '#1a237e' }}>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold" style={{ color: '#7c4dff' }}>Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
