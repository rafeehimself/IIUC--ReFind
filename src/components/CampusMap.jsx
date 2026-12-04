import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Crosshair, CheckCircle2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';

// IIUC Kumira Campus Center Coordinates
const IIUC_CENTER = [22.4958, 91.7212];

const PRESET_SPOTS = [
  { name: 'IIUC Main Gate / Campus Center', coords: [22.4958, 91.7212] },
  { name: 'Central Library', coords: [22.4964, 91.7219] },
  { name: 'CSE & Science Faculty Building', coords: [22.4952, 91.7204] },
  { name: 'IIUC Central Mosque', coords: [22.4969, 91.7208] },
  { name: 'Student Cafeteria', coords: [22.4949, 91.7218] },
];

export default function CampusMap({ onSelectLocation, compact = false }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const navigate = useNavigate();

  const [pinnedCoords, setPinnedCoords] = useState(IIUC_CENTER);
  const [locationLabel, setLocationLabel] = useState('IIUC Main Gate / Campus Center');
  const [locating, setLocating] = useState(false);

  // Custom Pin Icon
  const customIcon = L.divIcon({
    className: 'custom-iiuc-pin',
    html: `<div style="background:#0B6623;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;">
      <div style="width:8px;height:8px;background:#C9A227;border-radius:50%;transform:rotate(45deg);"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current).setView(IIUC_CENTER, 17);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | IIUC ReFind',
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker(IIUC_CENTER, { icon: customIcon, draggable: true }).addTo(map);

    // ম্যাপে ক্লিক করলে পিন বসবে
    map.on('click', (e) => {
      const { lat, lng } = e.latlng;
      marker.setLatLng([lat, lng]);
      updatePinState(lat, lng, `Custom Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    });

    // পিন ড্র্যাগ করে সরালেও লোকেশন আপডেট হবে
    marker.on('dragend', () => {
      const { lat, lng } = marker.getLatLng();
      updatePinState(lat, lng, `Pinned Spot (${lat.toFixed(4)}, ${lng.toFixed(4)})`);
    });

    mapInstanceRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  const updatePinState = (lat, lng, label) => {
    setPinnedCoords([lat, lng]);
    setLocationLabel(label);
    if (onSelectLocation) {
      onSelectLocation({
        label,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
      });
    }
  };

  const handlePresetClick = (spot) => {
    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.flyTo(spot.coords, 18);
      markerRef.current.setLatLng(spot.coords);
    }
    updatePinState(spot.coords[0], spot.coords[1], spot.name);
  };

  const handleUseMyGPS = () => {
    if (!navigator.geolocation) {
      toast.error('Your browser does not support GPS location');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (mapInstanceRef.current && markerRef.current) {
          mapInstanceRef.current.flyTo([latitude, longitude], 18);
          markerRef.current.setLatLng([latitude, longitude]);
        }
        updatePinState(
          latitude,
          longitude,
          `Current GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`
        );
        toast.success('Current GPS location pinned!');
        setLocating(false);
      },
      () => {
        toast.error('Please allow location permission in browser');
        setLocating(false);
      }
    );
  };

  const handleProceedToReport = () => {
    const formatted = `${locationLabel} [GPS: ${pinnedCoords[0].toFixed(4)}, ${pinnedCoords[1].toFixed(4)}]`;
    navigate(`/report?location=${encodeURIComponent(formatted)}`);
  };

  return (
    <section className={compact ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 mb-8'}>
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 border border-iiuc-green/15 dark:border-slate-800 shadow-sm">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-iiuc-green dark:text-emerald-400">
              <Navigation className="w-3.5 h-3.5" /> Interactive Pin-Drop Map
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-iiuc-dark dark:text-white mt-0.5">
              Click Anywhere on IIUC Map to Set Location
            </h2>
          </div>

          <button
            type="button"
            onClick={handleUseMyGPS}
            disabled={locating}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-iiuc-sand dark:bg-slate-800 text-iiuc-dark dark:text-emerald-400 border border-iiuc-green/25 hover:bg-iiuc-green hover:text-white transition-colors cursor-pointer self-start"
          >
            <Crosshair className="w-4 h-4" />
            {locating ? 'Detecting GPS...' : 'Use My Current GPS'}
          </button>
        </div>

        {/* Quick Spot Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          {PRESET_SPOTS.map((spot) => (
            <button
              type="button"
              key={spot.name}
              onClick={() => handlePresetClick(spot)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                locationLabel === spot.name
                  ? 'bg-iiuc-green text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-iiuc-green/15'
              }`}
            >
              {spot.name}
            </button>
          ))}
        </div>

        {/* Interactive Leaflet Map */}
        <div
          ref={mapContainerRef}
          className={`w-full ${
            compact ? 'h-[260px]' : 'h-[380px]'
          } rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 z-0`}
        />

        {/* Selected Location Control Bar */}
        <div className="mt-4 p-3.5 rounded-2xl bg-iiuc-sand/80 dark:bg-slate-800/90 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex-1">
            <label className="block text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">
              Selected Spot Name (You can edit this)
            </label>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-iiuc-green dark:text-emerald-400 shrink-0" />
              <input
                type="text"
                value={locationLabel}
                onChange={(e) => {
                  setLocationLabel(e.target.value);
                  if (onSelectLocation) {
                    onSelectLocation({
                      label: e.target.value,
                      lat: Number(pinnedCoords[0].toFixed(6)),
                      lng: Number(pinnedCoords[1].toFixed(6)),
                    });
                  }
                }}
                placeholder="e.g., 2nd Floor, CSE Building"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:border-iiuc-green"
              />
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Coordinates: {pinnedCoords[0].toFixed(5)}, {pinnedCoords[1].toFixed(5)}
            </p>
          </div>

          {!compact && (
            <button
              type="button"
              onClick={handleProceedToReport}
              className="inline-flex items-center justify-center gap-2 bg-iiuc-green hover:bg-iiuc-dark text-white font-bold px-5 py-3 rounded-xl text-xs sm:text-sm shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <CheckCircle2 className="w-4 h-4" />
              Report Item Here <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}