import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Car, Menu, X, Bell, User, LogOut, LayoutDashboard, Shield, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotif } from '../context/NotificationContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { unread, notifications, markRead } = useNotif();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const toggleNotif = () => {
    setNotifOpen(o => !o);
    setDropOpen(false);
    if (!notifOpen) markRead();
  };

  const navLinks = [
    { to: '/search', label: 'Find Ride' },
    ...(user ? [{ to: '/create-ride', label: 'Offer Ride', icon: <Plus size={14} /> }] : []),
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b" style={{ background: 'white', borderColor: '#e8eaf6' }}>
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#1a237e' }}>
            <Car size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg" style={{ color: '#1a237e' }}>RideShare <span style={{ color: '#2979ff' }}>Connect</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}
              className={`flex items-center gap-1 text-sm font-medium transition-colors`}
              style={{ color: location.pathname === l.to ? '#2979ff' : '#3949ab' }}>
              {l.icon}{l.label}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button onClick={() => navigate('/dashboard')}
                className="hidden md:flex items-center gap-1 text-sm font-medium transition-colors"
                style={{ color: '#3949ab' }}>
                <LayoutDashboard size={16} /> Dashboard
              </button>
              {user.role === 'admin' && (
                <button onClick={() => navigate('/admin')}
                  className="hidden md:flex items-center gap-1 text-sm font-medium transition-colors"
                  style={{ color: '#2979ff' }}>
                  <Shield size={16} /> Admin
                </button>
              )}

              {/* Notification Bell */}
              <div className="relative">
                <button onClick={toggleNotif}
                  className="relative w-9 h-9 rounded-full flex items-center justify-center transition-all border"
                  style={{ background: '#f0f4ff', borderColor: '#c5cae9', color: '#3949ab' }}>
                  <Bell size={16} />
                  {unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full text-white text-xs flex items-center justify-center font-bold">
                      {unread > 9 ? '9+' : unread}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl overflow-hidden"
                      style={{ background: 'white', border: '1px solid #c5cae9' }}>
                      <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: '#e8eaf6' }}>
                        <span className="text-sm font-semibold" style={{ color: '#1a237e' }}>Notifications</span>
                        <button onClick={() => setNotifOpen(false)} style={{ color: '#9fa8da' }}>
                          <X size={14} />
                        </button>
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm" style={{ color: '#9fa8da' }}>
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 15).map((n, i) => (
                            <div key={i} className="px-4 py-3 border-b hover:bg-blue-50 transition-colors" style={{ borderColor: '#e8eaf6' }}>
                              <p className="text-sm" style={{ color: '#1a237e' }}>{n.message}</p>
                              <p className="text-xs mt-1" style={{ color: '#9fa8da' }}>
                                {new Date(n.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Dropdown */}
              <div className="relative">
                <button onClick={() => { setDropOpen(!dropOpen); setNotifOpen(false); }}
                  className="flex items-center gap-2 rounded-full px-3 py-1.5 border transition-all"
                  style={{ background: '#f0f4ff', borderColor: '#c5cae9' }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: '#1a237e' }}>
                    {user.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm hidden md:block" style={{ color: '#1a237e' }}>{user.name?.split(' ')[0]}</span>
                </button>
                <AnimatePresence>
                  {dropOpen && (
                    <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                      className="absolute right-0 top-12 w-48 rounded-xl overflow-hidden shadow-2xl"
                      style={{ background: 'white', border: '1px solid #c5cae9' }}>
                      <Link to="/profile" onClick={() => setDropOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 text-sm hover:bg-blue-50 transition-colors"
                        style={{ color: '#1a237e' }}>
                        <User size={14} /> Profile
                      </Link>
                      <button onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-red-50 transition-colors"
                        style={{ color: '#e53935' }}>
                        <LogOut size={14} /> Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="text-sm font-medium px-3 py-1.5 transition-colors" style={{ color: '#3949ab' }}>Login</Link>
              <Link to="/register" className="text-sm px-4 py-2 rounded-lg font-semibold text-white transition-all hover:opacity-90"
                style={{ background: '#1a237e' }}>Sign Up</Link>
            </div>
          )}
          <button className="md:hidden" style={{ color: '#3949ab' }} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
            className="md:hidden overflow-hidden border-t" style={{ background: 'white', borderColor: '#e8eaf6' }}>
            <div className="px-4 py-4 flex flex-col gap-3">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)}
                  className="text-sm py-2 font-medium" style={{ color: '#1a237e' }}>{l.label}</Link>
              ))}
              {user && (
                <>
                  <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="text-sm py-2" style={{ color: '#1a237e' }}>Dashboard</Link>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-sm py-2" style={{ color: '#1a237e' }}>Profile</Link>
                  <button onClick={handleLogout} className="text-sm text-left py-2" style={{ color: '#e53935' }}>Logout</button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
