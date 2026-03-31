import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Clock, IndianRupee, FileText, Car } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';
import BackButton from '../components/BackButton';

// Geocode a city name to lat/lng using OpenStreetMap Nominatim (free, no API key)
const geocode = async (place) => {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place)}&format=json&limit=1`
  );
  const data = await res.json();
  if (data.length === 0) return null;
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
};

export default function CreateRide() {
  const navigate = useNavigate();
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [form, setForm] = useState({
    from: '', to: '', date: '', time: '', seats: 2,
    price: '', genderPreference: 'any', description: '',
    vehicleType: 'car', vehicleModel: '', vehicleNumber: ''
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Load Leaflet dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    import('leaflet').then(L => {
      // Fix default marker icons
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!leafletMap.current && mapRef.current) {
        leafletMap.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(leafletMap.current);
        setMapLoaded(true);
      }
    });

    return () => {
      if (leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
      }
    };
  }, []);

  const updateMap = async () => {
    if (!leafletMap.current || !form.from || !form.to) return;
    const L = (await import('leaflet')).default;

    // Clear old markers and polyline
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    if (polylineRef.current) { polylineRef.current.remove(); polylineRef.current = null; }

    const [fromCoords, toCoords] = await Promise.all([geocode(form.from), geocode(form.to)]);

    if (!fromCoords) { toast.error(`Could not find "${form.from}"`); return; }
    if (!toCoords) { toast.error(`Could not find "${form.to}"`); return; }

    const fromMarker = L.marker([fromCoords.lat, fromCoords.lng])
      .addTo(leafletMap.current)
      .bindPopup(`<b>From:</b> ${form.from}`).openPopup();
    const toMarker = L.marker([toCoords.lat, toCoords.lng])
      .addTo(leafletMap.current)
      .bindPopup(`<b>To:</b> ${form.to}`);

    markersRef.current = [fromMarker, toMarker];

    // Try OSRM for real road route (free, no API key)
    try {
      const osrmRes = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${fromCoords.lng},${fromCoords.lat};${toCoords.lng},${toCoords.lat}?overview=full&geometries=geojson`
      );
      const osrmData = await osrmRes.json();
      if (osrmData.routes && osrmData.routes.length > 0) {
        const coords = osrmData.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        const distKm = Math.round(osrmData.routes[0].distance / 1000);
        const durMin = Math.round(osrmData.routes[0].duration / 60);
        polylineRef.current = L.polyline(coords, { color: '#1a237e', weight: 4 }).addTo(leafletMap.current);
        if (!form.price) set('price', Math.round(distKm * 1.5));
        toast.success(`Route: ~${distKm} km · ~${durMin} min`);
      } else {
        throw new Error('No route');
      }
    } catch {
      // Fallback to straight line
      polylineRef.current = L.polyline(
        [[fromCoords.lat, fromCoords.lng], [toCoords.lat, toCoords.lng]],
        { color: '#1a237e', weight: 3, dashArray: '8 4' }
      ).addTo(leafletMap.current);
      const R = 6371;
      const dLat = (toCoords.lat - fromCoords.lat) * Math.PI / 180;
      const dLon = (toCoords.lng - fromCoords.lng) * Math.PI / 180;
      const a = Math.sin(dLat/2)**2 + Math.cos(fromCoords.lat * Math.PI/180) * Math.cos(toCoords.lat * Math.PI/180) * Math.sin(dLon/2)**2;
      const dist = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
      if (!form.price) set('price', Math.round(dist * 1.5));
      toast.success(`Route shown · ~${dist} km`);
    }

    leafletMap.current.fitBounds([
      [fromCoords.lat, fromCoords.lng],
      [toCoords.lat, toCoords.lng]
    ], { padding: [40, 40] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.from || !form.to) { toast.error('Enter pickup and drop locations'); return; }
    setLoading(true);
    try {
      await api.post('/rides', form);
      toast.success('Ride published successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create ride');
    } finally { setLoading(false); }
  };

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <BackButton />
          <h1 className="text-3xl font-black mb-1" style={{ color: '#1a237e' }}>Offer a Ride</h1>          <p className="text-sm mb-6" style={{ color: '#5c6bc0' }}>Share your journey and split the costs</p>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Route */}
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                  <MapPin size={14} style={{ color: '#2979ff' }} /> Route
                </h3>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#2979ff' }} />
                  <input required placeholder="Pickup city / area (e.g. Mumbai)" value={form.from}
                    onChange={e => set('from', e.target.value)}
                    className="input-field w-full pl-9 pr-4 py-3 text-sm" />
                </div>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#1a237e' }} />
                  <input required placeholder="Drop city / area (e.g. Pune)" value={form.to}
                    onChange={e => set('to', e.target.value)}
                    className="input-field w-full pl-9 pr-4 py-3 text-sm" />
                </div>
                <button type="button" onClick={updateMap}
                  className="btn-outline w-full py-2.5 rounded-xl text-sm flex items-center justify-center gap-2">
                  <MapPin size={14} /> Show Route on Map
                </button>
              </div>

              {/* Date & Time */}
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                  <Clock size={14} style={{ color: '#2979ff' }} /> Date & Time
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" required value={form.date} onChange={e => set('date', e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field px-4 py-3 text-sm" />
                  <input type="time" required value={form.time} onChange={e => set('time', e.target.value)}
                    className="input-field px-4 py-3 text-sm" />
                </div>
              </div>

              {/* Ride Details */}
              <div className="card p-5 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                  <Car size={14} style={{ color: '#2979ff' }} /> Ride Details
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-medium mb-2 block" style={{ color: '#5c6bc0' }}>Seats available</label>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => set('seats', Math.max(1, form.seats - 1))}
                        className="w-9 h-9 rounded-lg border-2 font-bold flex items-center justify-center hover:bg-blue-50"
                        style={{ borderColor: '#c5cae9', color: '#1a237e' }}>−</button>
                      <span className="font-black text-xl w-6 text-center" style={{ color: '#1a237e' }}>{form.seats}</span>
                      <button type="button" onClick={() => set('seats', Math.min(form.vehicleType === 'bike' ? 1 : 8, form.seats + 1))}
                        className="w-9 h-9 rounded-lg border-2 font-bold flex items-center justify-center hover:bg-blue-50"
                        style={{ borderColor: '#c5cae9', color: '#1a237e' }}>+</button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium mb-2 block" style={{ color: '#5c6bc0' }}>Price per seat (₹)</label>
                    <div className="relative">
                      <IndianRupee size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#9fa8da' }} />
                      <input type="number" required min="1" placeholder="0" value={form.price}
                        onChange={e => set('price', e.target.value)}
                        className="input-field w-full pl-9 pr-4 py-2.5 text-sm" />
                    </div>
                    <p className="text-xs mt-1" style={{ color: '#9fa8da' }}>Auto-suggested after showing route</p>
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium mb-2 block" style={{ color: '#5c6bc0' }}>Gender preference</label>
                  <div className="flex gap-2">
                    {[['any', 'Any'], ['male', '👨 Men'], ['female', '👩 Women']].map(([val, label]) => (
                      <button key={val} type="button" onClick={() => set('genderPreference', val)}
                        className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all border-2"
                        style={{
                          background: form.genderPreference === val ? '#1a237e' : 'white',
                          color: form.genderPreference === val ? 'white' : '#1a237e',
                          borderColor: '#1a237e'
                        }}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Vehicle Info */}
              <div className="card p-5 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2" style={{ color: '#9fa8da' }}>
                  <Car size={14} style={{ color: '#2979ff' }} /> Vehicle Info
                </h3>
                {/* Bike or Car */}
                <div className="grid grid-cols-2 gap-2">
                  {[['car', 'Car'], ['bike', 'Bike']].map(([val, label]) => (
                    <button key={val} type="button" onClick={() => { set('vehicleType', val); set('seats', val === 'bike' ? 1 : 2); }}
                      className="py-2.5 rounded-xl text-sm font-semibold transition-all border-2"
                      style={{
                        background: form.vehicleType === val ? '#1a237e' : 'white',
                        color: form.vehicleType === val ? 'white' : '#1a237e',
                        borderColor: '#1a237e'
                      }}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Car size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#9fa8da' }} />
                  <input required placeholder="Vehicle model (e.g. Swift Dzire, Activa) *" value={form.vehicleModel}
                    onChange={e => set('vehicleModel', e.target.value)}
                    className="input-field w-full pl-9 pr-4 py-3 text-sm" />
                </div>
                <input required placeholder="Vehicle number (e.g. MH12AB1234) *" value={form.vehicleNumber}
                  onChange={e => set('vehicleNumber', e.target.value)}
                  className="input-field w-full px-4 py-3 text-sm font-mono" />
              </div>

              {/* Note */}
              <div className="card p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 mb-3" style={{ color: '#9fa8da' }}>
                  <FileText size={14} style={{ color: '#2979ff' }} /> Note for passengers (optional)
                </h3>
                <textarea placeholder="Any info (luggage allowed, stops, AC, etc.)" value={form.description}
                  onChange={e => set('description', e.target.value)} rows={3}
                  className="input-field w-full px-4 py-3 text-sm resize-none" />
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full py-4 rounded-xl text-base font-bold disabled:opacity-50 flex items-center justify-center gap-2">
                {loading
                  ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  : '🚗 Publish Ride'}
              </button>
            </form>

            {/* Map */}
            <div className="space-y-3">
              <div className="card overflow-hidden" style={{ height: '420px' }}>
                <div ref={mapRef} style={{ height: '100%', width: '100%' }} />
              </div>
              <div className="card p-4">
                <p className="text-xs font-medium mb-1" style={{ color: '#1a237e' }}>How to use the map</p>
                <ol className="text-xs space-y-1" style={{ color: '#5c6bc0' }}>
                  <li>1. Enter pickup and drop locations</li>
                  <li>2. Click <strong>"Show Route on Map"</strong></li>
                  <li>3. Price gets auto-suggested based on distance</li>
                </ol>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
