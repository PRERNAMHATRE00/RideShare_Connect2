import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, MapPin, X } from 'lucide-react';
import api from '../lib/api';
import RideCard from '../components/RideCard';
import SkeletonCard from '../components/SkeletonCard';
import BackButton from '../components/BackButton';

const geocode = async (place) => {
  const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(place)}&format=json&limit=1`);
  const data = await res.json();
  if (!data.length) return null;
  return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
};

export default function SearchRides() {
  const [params] = useSearchParams();
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markersRef = useRef([]);
  const polylineRef = useRef(null);
  const [form, setForm] = useState({
    from: params.get('from') || '',
    to: params.get('to') || '',
    date: params.get('date') || '',
    seats: '1',
    gender: 'any',
    driverGender: 'any',
    vehicleType: 'any'
  });

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // Init map
  useEffect(() => {
    import('leaflet').then(L => {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      if (!leafletMap.current && mapRef.current) {
        leafletMap.current = L.map(mapRef.current).setView([20.5937, 78.9629], 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap'
        }).addTo(leafletMap.current);
      }
    });
    return () => { if (leafletMap.current) { leafletMap.current.remove(); leafletMap.current = null; } };
  }, []);

  const showRouteOnMap = async (fromStr, toStr) => {
    if (!leafletMap.current || !fromStr || !toStr) return;
    const L = (await import('leaflet')).default;
    markersRef.current.forEach(m => m.remove()); markersRef.current = [];
    if (polylineRef.current) { polylineRef.current.remove(); polylineRef.current = null; }
    const [fc, tc] = await Promise.all([geocode(fromStr), geocode(toStr)]);
    if (!fc || !tc) return;
    markersRef.current = [
      L.marker([fc.lat, fc.lng]).addTo(leafletMap.current).bindPopup(`From: ${fromStr}`),
      L.marker([tc.lat, tc.lng]).addTo(leafletMap.current).bindPopup(`To: ${toStr}`)
    ];
    try {
      const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${fc.lng},${fc.lat};${tc.lng},${tc.lat}?overview=full&geometries=geojson`);
      const d = await r.json();
      if (d.routes?.[0]) {
        const coords = d.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        polylineRef.current = L.polyline(coords, { color: '#1a237e', weight: 4 }).addTo(leafletMap.current);
      }
    } catch {
      polylineRef.current = L.polyline([[fc.lat, fc.lng], [tc.lat, tc.lng]], { color: '#1a237e', weight: 3, dashArray: '8 4' }).addTo(leafletMap.current);
    }
    leafletMap.current.fitBounds([[fc.lat, fc.lng], [tc.lat, tc.lng]], { padding: [40, 40] });
  };

  const search = async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams(Object.fromEntries(Object.entries(form).filter(([, v]) => v && v !== 'any')));
      const { data } = await api.get(`/rides/search?${q}`);
      // Filter by driver gender if selected
      const filtered = form.driverGender !== 'any'
        ? data.filter(r => r.driver?.gender === form.driverGender)
        : data;
      const filtered2 = form.vehicleType !== 'any'
        ? filtered.filter(r => r.vehicleType === form.vehicleType)
        : filtered;
      setRides(filtered2);
      if (form.from && form.to) showRouteOnMap(form.from, form.to);
    } catch { setRides([]); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (form.from || form.to) search();
    else api.get('/rides').then(r => setRides(r.data)).catch(() => {});
  }, []);

  return (
    <div className="page-bg pt-20 px-4 pb-12 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <BackButton />
        {/* Search bar */}
        <div className="card p-4 mb-4">
          <form onSubmit={e => { e.preventDefault(); search(); }} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#2979ff' }} />
              <input value={form.from} onChange={e => set('from', e.target.value)} placeholder="From"
                className="input-field w-full pl-9 pr-4 py-2.5 text-sm" />
            </div>
            <div className="relative flex-1">
              <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#1a237e' }} />
              <input value={form.to} onChange={e => set('to', e.target.value)} placeholder="To"
                className="input-field w-full pl-9 pr-4 py-2.5 text-sm" />
            </div>
            <input type="date" value={form.date} onChange={e => set('date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="input-field px-4 py-2.5 text-sm md:w-40" />
            <button type="button" onClick={() => setShowFilters(!showFilters)}
              className="px-3 py-2.5 rounded-xl flex items-center gap-1 text-sm border-2 transition-all"
              style={{ borderColor: showFilters ? '#1a237e' : '#c5cae9', color: '#1a237e', background: showFilters ? '#e8eaf6' : 'white' }}>
              <SlidersHorizontal size={14} /> Filters
            </button>
            <button type="submit" className="btn-primary px-6 py-2.5 rounded-xl text-sm flex items-center gap-2">
              <Search size={14} /> Search
            </button>
          </form>

          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              className="flex gap-4 mt-4 pt-4 flex-wrap" style={{ borderTop: '1px solid #e8eaf6' }}>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium" style={{ color: '#5c6bc0' }}>Seats:</label>
                <select value={form.seats} onChange={e => set('seats', e.target.value)} className="input-field px-3 py-1.5 text-xs">
                  {[1,2,3,4].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium" style={{ color: '#5c6bc0' }}>My gender pref:</label>
                <select value={form.gender} onChange={e => set('gender', e.target.value)} className="input-field px-3 py-1.5 text-xs">
                  <option value="any">Any</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium" style={{ color: '#5c6bc0' }}>Vehicle:</label>
                <select value={form.vehicleType} onChange={e => set('vehicleType', e.target.value)} className="input-field px-3 py-1.5 text-xs">
                  <option value="any">Any</option>
                  <option value="car">Car</option>
                  <option value="bike">Bike</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium" style={{ color: '#5c6bc0' }}>Driver gender:</label>
                <select value={form.driverGender} onChange={e => set('driverGender', e.target.value)} className="input-field px-3 py-1.5 text-xs">
                  <option value="any">Any</option>
                  <option value="male">Male driver</option>
                  <option value="female">Female driver</option>
                </select>
              </div>
            </motion.div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-4">
          {/* Results */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold" style={{ color: '#1a237e' }}>
                {loading ? 'Searching...' : `${rides.length} ride${rides.length !== 1 ? 's' : ''} found`}
              </h2>
              {(form.from || form.to) && (
                <button onClick={() => { setForm({ from: '', to: '', date: '', seats: '1', gender: 'any', driverGender: 'any' }); api.get('/rides').then(r => setRides(r.data)); }}
                  className="text-xs flex items-center gap-1" style={{ color: '#9fa8da' }}>
                  <X size={12} /> Clear
                </button>
              )}
            </div>
            {loading ? (
              <div className="space-y-3">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
            ) : rides.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                <div className="text-5xl mb-3">🚗</div>
                <h3 className="text-lg font-bold mb-1" style={{ color: '#1a237e' }}>No rides found</h3>
                <p style={{ color: '#9fa8da' }} className="text-sm">Try different dates or locations</p>
              </motion.div>
            ) : (
              <div className="space-y-3">
                {rides.map((ride, i) => <RideCard key={ride._id} ride={ride} index={i} />)}
              </div>
            )}
          </div>

          {/* Map */}
          <div className="card overflow-hidden" style={{ height: '500px' }}>
            <div ref={mapRef} style={{ height: '100%', width: '100%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}
