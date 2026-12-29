import React, { useEffect, useState, useRef } from 'react';
import { Navigation, MapPin, ShieldCheck, RefreshCw } from 'lucide-react';

interface LiveGPSDriverMapProps {
  destinationAddress?: string;
  destinationCoords?: { lat: number; lng: number };
  customerName?: string;
  className?: string;
  height?: string;
}

// Calculate Haversine distance in kilometers
function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

export const LiveGPSDriverMap: React.FC<LiveGPSDriverMapProps> = ({
  destinationAddress = 'Perundurai Main Road, Erode, TN 638052',
  destinationCoords = { lat: 11.4568, lng: 77.7224 },
  className = '',
  height = 'h-80 sm:h-96'
}) => {
  // Device GPS State
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number }>({
    lat: 11.4568,
    lng: 77.7224
  });
  const [gpsStatus, setGpsStatus] = useState<'initializing' | 'active' | 'denied' | 'unsupported'>('initializing');
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);
  const [speed, setSpeed] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [mapLoadFailed, setMapLoadFailed] = useState(false);

  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setMapLoadFailed(false);
    };
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Request & Watch Device Geolocation
  const startGpsTracking = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('unsupported');
      return;
    }

    setGpsStatus('initializing');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed: posSpeed } = pos.coords;
        setDriverPos({ lat: latitude, lng: longitude });
        setGpsAccuracy(Math.round(accuracy));
        setSpeed(posSpeed ? Math.round(posSpeed * 3.6) : 0);
        setGpsStatus('active');
        setLastUpdated(new Date());
      },
      (err) => {
        console.warn('Geolocation initial error:', err);
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed: posSpeed } = pos.coords;
        setDriverPos({ lat: latitude, lng: longitude });
        setGpsAccuracy(Math.round(accuracy));
        setSpeed(posSpeed ? Math.round(posSpeed * 3.6) : 0);
        setGpsStatus('active');
        setLastUpdated(new Date());
      },
      (err) => {
        console.warn('Geolocation watch error:', err);
        setGpsStatus((prev) => (prev === 'active' ? prev : 'denied'));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
    );
  };

  useEffect(() => {
    startGpsTracking();

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const distanceKm = calculateDistanceKm(
    driverPos.lat,
    driverPos.lng,
    destinationCoords.lat,
    destinationCoords.lng
  );

  return (
    <div className={`relative w-full rounded-3xl overflow-hidden border border-[#e5e2e1] shadow-md bg-white ${className}`}>
      {/* Top GPS Status Overlay Bar */}
      <div className="absolute top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Live GPS Badge */}
        <div className="pointer-events-auto bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-2xl shadow-md border border-[#e5e2e1] flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className={`w-3 h-3 rounded-full ${gpsStatus === 'active' ? 'bg-[#006a3b]' : 'bg-amber-500'}`}></span>
            {gpsStatus === 'active' && (
              <span className="absolute w-5 h-5 rounded-full bg-[#006a3b]/40 animate-ping"></span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black text-[#1c1b1b]">
              <span>{gpsStatus === 'active' ? 'Driver Device GPS Active' : 'Using Default Hub GPS'}</span>
              {gpsAccuracy && (
                <span className="text-[10px] bg-emerald-100 text-[#006a3b] px-1.5 py-0.5 rounded font-extrabold">
                  ±{gpsAccuracy}m
                </span>
              )}
            </div>
            <p className="text-[10px] text-[#6f7a70] font-bold">
              {distanceKm} km to destination • {lastUpdated ? lastUpdated.toLocaleTimeString() : 'Live'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={startGpsTracking}
            className="p-2.5 rounded-2xl bg-white/95 hover:bg-white text-[#006a3b] shadow-md border border-[#e5e2e1] font-bold text-xs flex items-center gap-1 cursor-pointer"
            title="Re-sync Device GPS"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Recenter GPS</span>
          </button>
        </div>
      </div>

      {/* Interactive Self-Sustained Map + Offline Hub Fallback */}
      <div className={`w-full ${height} relative bg-[#eef3ef] overflow-hidden`}>
        {isOnline && !mapLoadFailed ? (
          <iframe
            title="Interactive Device GPS Map"
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="no"
            marginHeight={0}
            marginWidth={0}
            onError={() => setMapLoadFailed(true)}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${driverPos.lng - 0.015}%2C${driverPos.lat - 0.012}%2C${driverPos.lng + 0.015}%2C${driverPos.lat + 0.012}&layer=mapnik&marker=${driverPos.lat}%2C${driverPos.lng}`}
            className="w-full h-full border-0 filter contrast-[1.05]"
          />
        ) : (
          <div
            className="w-full h-full relative"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0, 106, 59, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 106, 59, 0.08) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          >
            <svg
              viewBox="0 0 400 240"
              className="w-full h-full opacity-80"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <circle
                cx="200"
                cy="120"
                r="82"
                fill="rgba(0, 106, 59, 0.06)"
                stroke="rgba(0, 106, 59, 0.25)"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
              <path
                d="M 110 175 Q 165 95, 290 78"
                fill="none"
                stroke="#006a3b"
                strokeWidth="3"
                strokeDasharray="6 4"
              />
              <circle cx="290" cy="78" r="6" fill="#fb7800" />
            </svg>
          </div>
        )}

        {/* Custom Device GPS Pulse Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-[#006a3b]/20 animate-ping border-2 border-[#006a3b]"></div>
            <div className="absolute inset-0 m-auto w-7 h-7 rounded-full bg-[#006a3b] border-2 border-white text-white shadow-xl flex items-center justify-center">
              <Navigation className="w-4 h-4 fill-white" />
            </div>
          </div>
        </div>

        {/* Bottom Overlay Coordinates Banner */}
        <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-[#e5e2e1] shadow-lg flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#006a3b] shrink-0" />
            <div>
              <span className="font-extrabold text-[#1c1b1b] block">Live Device GPS Active</span>
              <span className="text-[10px] text-[#6f7a70]">
                Current Coordinates: {driverPos.lat.toFixed(4)}, {driverPos.lng.toFixed(4)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom GPS Diagnostics Bar */}
      <div className="p-3 bg-[#fcf9f8] border-t border-[#e5e2e1] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#1c1b1b]">
          <MapPin className="w-4 h-4 text-[#ea4335]" />
          <span className="font-bold text-[11px] truncate max-w-xs sm:max-w-md">
            Destination: {destinationAddress}
          </span>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-extrabold text-[#006a3b]">
          <span className="bg-[#006a3b]/10 px-2.5 py-1 rounded-xl">
            {distanceKm} km Remaining
          </span>
          {speed !== null && (
            <span className="bg-amber-100 text-amber-900 px-2.5 py-1 rounded-xl">
              ⚡ {speed} km/h
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
