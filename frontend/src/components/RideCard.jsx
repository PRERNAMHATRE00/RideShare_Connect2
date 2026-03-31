import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, Clock, Users, Car, IndianRupee } from 'lucide-react';

const Stars = ({ rating }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map(i => (
      <span key={i} className={`text-xs ${i <= Math.round(rating) ? 'star-filled' : 'star-empty'}`}>★</span>
    ))}
  </div>
);

export default function RideCard({ ride, index = 0 }) {
  const navigate = useNavigate();
  const available = ride.seats - ride.seatsBooked;
  const date = new Date(ride.date);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}
      onClick={() => navigate(`/rides/${ride._id}`)}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
            style={{ background: '#1a237e' }}>
            {ride.driver?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-sm" style={{ color: '#1a237e' }}>{ride.driver?.name}</p>
            <div className="flex items-center gap-1">
              <Stars rating={ride.driver?.rating || 0} />
              <span className="text-xs" style={{ color: '#9fa8da' }}>({ride.driver?.totalRatings || 0})</span>
            </div>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-0.5 font-bold text-lg" style={{ color: '#2979ff' }}>
            <IndianRupee size={14} /><span>{ride.price}</span>
          </div>
          <p className="text-xs" style={{ color: '#9fa8da' }}>per seat</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <div className="flex flex-col items-center gap-1">
          <div className="w-2 h-2 rounded-full" style={{ background: '#2979ff' }} />
          <div className="w-0.5 h-6" style={{ background: '#c5cae9' }} />
          <div className="w-2 h-2 rounded-full" style={{ background: '#1a237e' }} />
        </div>
        <div className="flex-1 flex flex-col gap-2">
          <div className="flex items-center gap-1">
            <MapPin size={12} style={{ color: '#2979ff' }} />
            <span className="text-sm truncate" style={{ color: '#1a237e' }}>{ride.from}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin size={12} style={{ color: '#1a237e' }} />
            <span className="text-sm truncate" style={{ color: '#1a237e' }}>{ride.to}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 pt-3 flex-wrap" style={{ borderTop: '1px solid #e8eaf6' }}>
        <div className="flex items-center gap-1 text-xs" style={{ color: '#5c6bc0' }}>
          <Clock size={12} />
          <span>{date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {ride.time}</span>
        </div>
        <div className="flex items-center gap-1 text-xs" style={{ color: '#5c6bc0' }}>
          <Users size={12} />
          <span>{available} seat{available !== 1 ? 's' : ''} left</span>
        </div>
        <div className="flex items-center gap-1 text-xs ml-auto" style={{ color: '#9fa8da' }}>
          <span>{ride.vehicleType === 'bike' ? 'Bike' : 'Car'}</span>
          {ride.vehicleModel && <span>· {ride.vehicleModel}</span>}
          {ride.vehicleNumber && (
            <span className="font-mono px-1 rounded text-xs" style={{ background: '#e8eaf6', color: '#5c6bc0' }}>{ride.vehicleNumber}</span>
          )}
        </div>
      </div>

      {ride.genderPreference !== 'any' && (
        <div className="mt-2">
          <span className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: '#ede7f6', color: '#6a1b9a' }}>
            {ride.genderPreference === 'female' ? '👩 Women only' : '👨 Men only'}
          </span>
        </div>
      )}
    </motion.div>
  );
}
