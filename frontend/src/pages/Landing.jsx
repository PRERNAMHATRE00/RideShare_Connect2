import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Car, Shield, Zap, Users, MapPin, ChevronRight, Mail, Phone } from 'lucide-react';
import AdBanner from '../components/AdBanner';

const features = [
  { icon: <Car size={28} />, title: 'Travel everywhere', desc: 'Explore India with carpool options.' },
  { icon: <Shield size={28} />, title: 'Prices like nowhere', desc: 'Share fuel & toll costs.' },
  { icon: <Zap size={28} />, title: 'Ride with confidence', desc: 'Verified profiles.' },
];

const popularRoutes = [
  { from: 'Mumbai', to: 'Vasai' },
  { from: 'Vasai', to: 'Virar' },
  { from: 'Nallasopara', to: 'Virar' },
];

const faqs = [
  { q: 'How do I book a ride?', a: 'Simply search for your destination, choose the date you want to travel and pick the carpool that suits you best!' },
  { q: 'How do I publish a ride?', a: 'Offering a ride is easy. Indicate your departure and arrival points, the date and time, and how many passengers you can take.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [passengers, setPassengers] = useState('1');

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/search?from=${from}&to=${to}&date=${date}&seats=${passengers}`);
  };

  return (
    <div className="min-h-screen" style={{ background: '#e8f0fe', color: '#1a237e' }}>

      {/* Hero */}
      <section className="pt-24 pb-12 px-6 max-w-6xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-5xl font-black leading-tight mb-4" style={{ color: '#1a237e' }}>
            Earn. Connect.<br />Contribute to Society
          </h1>
          <p className="text-base mb-8" style={{ color: '#3949ab' }}>
            Partner with us to drive your own livelihood and more.
          </p>
          <div className="flex gap-3">
            <button onClick={() => navigate('/register')}
              className="px-6 py-3 rounded-lg font-semibold text-white text-sm transition-all hover:opacity-90"
              style={{ background: '#1a237e' }}>
              Sign up Now
            </button>
            <button onClick={() => navigate('/search')}
              className="px-6 py-3 rounded-lg font-semibold text-sm border-2 transition-all hover:bg-blue-50"
              style={{ color: '#1a237e', borderColor: '#1a237e' }}>
              Find a Ride
            </button>
          </div>
        </motion.div>

        {/* Illustration placeholder */}
        <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
          className="hidden lg:flex items-center justify-center">
          <div className="w-72 h-72 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(26,35,126,0.08)' }}>
            <Car size={120} style={{ color: '#1a237e', opacity: 0.3 }} />
          </div>
        </motion.div>
      </section>

      {/* Welcome + Search */}
      <section className="px-6 py-10 max-w-4xl mx-auto text-center">
        <p className="text-sm font-semibold mb-1" style={{ color: '#2979ff' }}>RideShare Connect</p>
        <h2 className="text-3xl font-black mb-6" style={{ color: '#1a237e' }}>Welcome to RideShare Connect</h2>

        <div className="flex gap-3 justify-center mb-8">
          <button onClick={() => navigate('/create-ride')}
            className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm"
            style={{ background: '#1a237e' }}>
            Offer a Ride
          </button>
          <button onClick={() => navigate('/search')}
            className="px-6 py-2.5 rounded-lg font-semibold text-sm border-2"
            style={{ color: '#1a237e', borderColor: '#1a237e', background: 'white' }}>
            Find a Ride
          </button>
        </div>

        {/* Search Box */}
        <div className="rounded-2xl p-6 shadow-md" style={{ background: 'white' }}>
          <h3 className="text-xl font-bold mb-5" style={{ color: '#1a237e' }}>Find Your Perfect Ride</h3>
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#2979ff' }} />
              <input value={from} onChange={e => setFrom(e.target.value)}
                placeholder="Leaving from"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm border outline-none focus:border-blue-400"
                style={{ borderColor: '#c5cae9', color: '#1a237e', background: '#f8f9ff' }} />
            </div>
            <div className="relative flex-1">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#2979ff' }} />
              <input value={to} onChange={e => setTo(e.target.value)}
                placeholder="Going to"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm border outline-none focus:border-blue-400"
                style={{ borderColor: '#c5cae9', color: '#1a237e', background: '#f8f9ff' }} />
            </div>
            <input type="date" value={date} onChange={e => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="px-4 py-2.5 rounded-lg text-sm border outline-none focus:border-blue-400 md:w-40"
              style={{ borderColor: '#c5cae9', color: '#1a237e', background: '#f8f9ff' }} />
            <select value={passengers} onChange={e => setPassengers(e.target.value)}
              className="px-4 py-2.5 rounded-lg text-sm border outline-none md:w-36"
              style={{ borderColor: '#c5cae9', color: '#1a237e', background: '#f8f9ff' }}>
              {[1,2,3,4].map(n => <option key={n} value={n}>{n} passenger{n > 1 ? 's' : ''}</option>)}
            </select>
            <button type="submit"
              className="px-6 py-2.5 rounded-lg font-semibold text-white text-sm hover:opacity-90 transition-all"
              style={{ background: '#2979ff' }}>
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Popular Routes */}
      <section className="px-6 py-6 max-w-4xl mx-auto">
        <h3 className="text-lg font-bold mb-4" style={{ color: '#1a237e' }}>Where do you want to go?</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {popularRoutes.map((r, i) => (
            <motion.button key={i} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.08 }}
              onClick={() => navigate(`/search?from=${r.from}&to=${r.to}`)}
              className="flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium hover:shadow-md transition-all"
              style={{ background: 'white', color: '#1a237e', border: '1px solid #c5cae9' }}>
              <span>{r.from} → {r.to}</span>
              <ChevronRight size={16} style={{ color: '#2979ff' }} />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-6 py-12 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          {features.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <div className="flex justify-center mb-3" style={{ color: '#2979ff' }}>{f.icon}</div>
              <h4 className="font-bold text-base mb-1" style={{ color: '#1a237e' }}>{f.title}</h4>
              <p className="text-sm" style={{ color: '#5c6bc0' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Ad Banner */}
      <section className="max-w-4xl mx-auto px-6 py-4">
        <AdBanner style="horizontal" />
      </section>

      {/* Help Centre */}
      <section className="px-6 py-10 max-w-4xl mx-auto">
        <div className="rounded-2xl p-8 shadow-sm" style={{ background: 'white' }}>
          <h3 className="text-2xl font-black text-center mb-8" style={{ color: '#1a237e' }}>
            RideShare Connect Help Centre
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            {faqs.map((f, i) => (
              <div key={i}>
                <h4 className="font-bold mb-2 text-sm" style={{ color: '#1a237e' }}>{f.q}</h4>
                <p className="text-sm" style={{ color: '#5c6bc0' }}>{f.a}</p>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="mt-8 pt-6 border-t" style={{ borderColor: '#e8eaf6' }}>
            <h4 className="text-xl font-black text-center mb-6" style={{ color: '#1a237e' }}>Contact Us</h4>
            <div className="flex flex-col sm:flex-row justify-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <Mail size={24} style={{ color: '#2979ff' }} />
                <span className="text-sm" style={{ color: '#3949ab' }}>demosupport@rideshareconnect.com</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <Phone size={24} style={{ color: '#2979ff' }} />
                <span className="text-sm" style={{ color: '#3949ab' }}>+91 87669 94475</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 text-center text-xs" style={{ color: '#7986cb', borderTop: '1px solid #c5cae9' }}>
        © 2025 RideShare Connect | All Rights Reserved
      </footer>
    </div>
  );
}
