import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-bg pt-16 flex items-center justify-center px-4 min-h-screen">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="card p-8">
          <BackButton />
          <h1 className="text-2xl font-black text-center mb-6" style={{ color: '#1a237e' }}>User Login</h1>          <form onSubmit={handleSubmit} className="space-y-4">
            <input type="email" placeholder="Email (e.g. user@gmail.com)" required
              value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              className="input-field w-full px-4 py-3 text-sm" />
            <div className="relative">
              <input
                type={show ? 'text' : 'password'}
                placeholder="Password"
                required
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="input-field w-full px-4 py-3 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
                style={{ color: '#9fa8da' }}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 rounded-xl text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading
                ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                : 'Login'}
            </button>
          </form>
          <p className="text-center text-sm mt-6" style={{ color: '#1a237e' }}>
            New user?{' '}
            <Link to="/register" className="font-semibold" style={{ color: '#7c4dff' }}>Create an account</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
