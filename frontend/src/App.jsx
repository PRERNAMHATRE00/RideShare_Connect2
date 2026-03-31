import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotifProvider } from './context/NotificationContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import SearchRides from './pages/SearchRides';
import RideDetails from './pages/RideDetails';
import CreateRide from './pages/CreateRide';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import Navbar from './components/Navbar';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/dashboard" />;
  return children;
};

const AppRoutes = () => (
  <>
    <Navbar />
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/search" element={<SearchRides />} />
      <Route path="/rides/:id" element={<RideDetails />} />
      <Route path="/create-ride" element={<ProtectedRoute><CreateRide /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/chat/:bookingId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminPanel /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NotifProvider>
          <AppRoutes />
          <Toaster
          position="top-right"
          toastOptions={{
            style: { background: 'white', color: '#1a237e', border: '1px solid #c5cae9', boxShadow: '0 4px 16px rgba(26,35,126,0.12)' },
            success: { iconTheme: { primary: '#1a237e', secondary: '#fff' } }
          }}
        />
        </NotifProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
