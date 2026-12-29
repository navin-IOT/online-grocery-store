import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  X,
  Locate,
  Crosshair,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Navigation,
} from 'lucide-react';

export const PERUNDURAI_HUB = {
  name: 'Perundurai, TN',
  lat: 11.275,
  lng: 77.583,
  maxRadiusKm: 6,
} as const;

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function parseGpsCoordinates(
  input: string
): { lat: number; lng: number } | null {
  if (!input) return null;
  const cleaned = input.trim();

  // Matches e.g. "11.2750° N, 77.5830° E", "11.2750 N, 77.5830 E", or "11.2750, 77.5830"
  const match = cleaned.match(
    /^([+-]?\d+(?:\.\d+)?)\s*°?\s*([NS])?\s*[,;\s]\s*([+-]?\d+(?:\.\d+)?)\s*°?\s*([EW])?$/i
  );
  if (!match) return null;

  let lat = parseFloat(match[1]);
  const latDir = match[2]?.toUpperCase();
  let lng = parseFloat(match[3]);
  const lngDir = match[4]?.toUpperCase();

  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (latDir === 'S') lat = -Math.abs(lat);
  if (latDir === 'N') lat = Math.abs(lat);
  if (lngDir === 'W') lng = -Math.abs(lng);
  if (lngDir === 'E') lng = Math.abs(lng);

  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  return { lat, lng };
}

export function formatGpsCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

function createHubIcon(): L.DivIcon {
  return L.divIcon({
    className: 'frutgo-hub-marker',
    html: `
      <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);pointer-events:none;">
        <div style="width:28px;height:28px;border-radius:9999px;background:#004d2a;border:3px solid #ffffff;box-shadow:0 4px 10px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </div>
        <div style="margin-top:3px;padding:1px 6px;border-radius:6px;background:#004d2a;color:#ffffff;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);letter-spacing:0.01em;">
          Perundurai Hub
        </div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function createCustomerPinIcon(isInside: boolean): L.DivIcon {
  const fill = isInside ? '#006a3b' : '#dc2626';
  const ring = isInside ? 'rgba(0,106,59,0.22)' : 'rgba(220,38,38,0.22)';
  return L.divIcon({
    className: 'frutgo-customer-pin',
    html: `
      <div style="position:relative;width:36px;height:44px;display:flex;align-items:flex-end;justify-content:center;cursor:grab;">
        <div style="position:absolute;bottom:2px;left:50%;transform:translateX(-50%);width:18px;height:8px;border-radius:9999px;background:${ring};"></div>
        <svg width="36" height="42" viewBox="0 0 36 42" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 4px 6px rgba(0,0,0,0.32));">
          <path d="M18 1C9.163 1 2 8.163 2 17c0 11.2 14.4 23.1 15.013 23.6a1.55 1.55 0 0 0 1.974 0C19.6 40.1 34 28.2 34 17 34 8.163 26.837 1 18 1Z" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>
          <circle cx="18" cy="17" r="6" fill="#ffffff"/>
          <circle cx="18" cy="17" r="2.6" fill="${fill}"/>
        </svg>
      </div>
    `,
    iconSize: [36, 44],
    iconAnchor: [18, 42],
  });
}

export interface DeliveryZoneMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCoords?: { lat: number; lng: number } | null;
  onConfirm: (coords: {
    lat: number;
    lng: number;
    distanceKm: number;
    formatted: string;
  }) => void;
}

export const DeliveryZoneMapModal: React.FC<DeliveryZoneMapModalProps> = ({
  isOpen,
  onClose,
  initialCoords,
  onConfirm,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const circleRef = useRef<L.Circle | null>(null);
  const pinMarkerRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);

  const [pinnedCoords, setPinnedCoords] = useState<{ lat: number; lng: number }>({
    lat: PERUNDURAI_HUB.lat,
    lng: PERUNDURAI_HUB.lng,
  });
  const [isLocating, setIsLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const distanceKm = useMemo(
    () =>
      calculateDistanceKm(
        pinnedCoords.lat,
        pinnedCoords.lng,
        PERUNDURAI_HUB.lat,
        PERUNDURAI_HUB.lng
      ),
    [pinnedCoords]
  );

  const isInsideRadius = distanceKm <= PERUNDURAI_HUB.maxRadiusKm;

  const initialCoordsRef = useRef(initialCoords);
  initialCoordsRef.current = initialCoords;

  // Reset initial pin every time the modal opens
  useEffect(() => {
    if (!isOpen) return;
    setGeoError('');
    const coords = initialCoordsRef.current;
    if (coords) {
      setPinnedCoords({ lat: coords.lat, lng: coords.lng });
    } else {
      setPinnedCoords({ lat: PERUNDURAI_HUB.lat, lng: PERUNDURAI_HUB.lng });
    }
  }, [isOpen]);

  // Close on Escape and prevent background page scroll
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Initialize Leaflet map once per open cycle
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const startCoords = initialCoordsRef.current;
    const startLat = startCoords?.lat ?? PERUNDURAI_HUB.lat;
    const startLng = startCoords?.lng ?? PERUNDURAI_HUB.lng;
    const startInside =
      calculateDistanceKm(
        startLat,
        startLng,
        PERUNDURAI_HUB.lat,
        PERUNDURAI_HUB.lng
      ) <= PERUNDURAI_HUB.maxRadiusKm;

    const map = L.map(mapContainerRef.current, {
      center: [PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng],
      zoom: 12,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const circle = L.circle([PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng], {
      radius: PERUNDURAI_HUB.maxRadiusKm * 1000,
      color: '#006a3b',
      weight: 2.5,
      dashArray: '8 6',
      fillColor: '#10b981',
      fillOpacity: 0.14,
      interactive: false,
    }).addTo(map);

    L.marker([PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng], {
      icon: createHubIcon(),
      interactive: false,
      zIndexOffset: -100,
    }).addTo(map);

    const pinMarker = L.marker([startLat, startLng], {
      icon: createCustomerPinIcon(startInside),
      draggable: true,
      zIndexOffset: 500,
    }).addTo(map);

    const line = L.polyline(
      [
        [PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng],
        [startLat, startLng],
      ],
      {
        color: startInside ? '#006a3b' : '#dc2626',
        weight: 2,
        dashArray: '5 5',
        opacity: 0.75,
        interactive: false,
      }
    ).addTo(map);

    pinMarker.on('drag', () => {
      const pos = pinMarker.getLatLng();
      setGeoError('');
      setPinnedCoords({ lat: pos.lat, lng: pos.lng });
    });

    pinMarker.on('dragend', () => {
      const pos = pinMarker.getLatLng();
      setPinnedCoords({ lat: pos.lat, lng: pos.lng });
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      setGeoError('');
      setPinnedCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    });

    mapRef.current = map;
    circleRef.current = circle;
    pinMarkerRef.current = pinMarker;
    lineRef.current = line;

    // Fit nicely to show the 6 km Perundurai radius (or include outside initial pin)
    const circleBounds = circle.getBounds();
    if (!startInside) {
      map.fitBounds(circleBounds.extend([startLat, startLng]), {
        padding: [28, 28],
        maxZoom: 14,
      });
    } else {
      map.fitBounds(circleBounds, { padding: [24, 24], maxZoom: 13 });
    }

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      circleRef.current = null;
      pinMarkerRef.current = null;
      lineRef.current = null;
    };
  }, [isOpen]);

  // Keep marker icon, position, and hub-to-pin line synced when coordinates change
  useEffect(() => {
    const marker = pinMarkerRef.current;
    const line = lineRef.current;
    if (!marker || !line) return;

    const current = marker.getLatLng();
    if (
      Math.abs(current.lat - pinnedCoords.lat) > 1e-7 ||
      Math.abs(current.lng - pinnedCoords.lng) > 1e-7
    ) {
      marker.setLatLng([pinnedCoords.lat, pinnedCoords.lng]);
    }
    marker.setIcon(createCustomerPinIcon(isInsideRadius));

    line.setLatLngs([
      [PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng],
      [pinnedCoords.lat, pinnedCoords.lng],
    ]);
    line.setStyle({
      color: isInsideRadius ? '#006a3b' : '#dc2626',
      opacity: distanceKm > 0.05 ? 0.75 : 0,
    });
  }, [pinnedCoords, isInsideRadius, distanceKm]);

  if (!isOpen) return null;

  const handleRecenter = () => {
    setGeoError('');
    if (mapRef.current && circleRef.current) {
      mapRef.current.fitBounds(circleRef.current.getBounds(), {
        padding: [24, 24],
        maxZoom: 13,
      });
    }
  };

  const handleUseMyLocation = () => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Location access is not supported by your browser. Tap the map to drop a pin.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPinnedCoords({ lat, lng });
        setIsLocating(false);

        const dist = calculateDistanceKm(
          lat,
          lng,
          PERUNDURAI_HUB.lat,
          PERUNDURAI_HUB.lng
        );
        if (mapRef.current && circleRef.current) {
          if (dist > PERUNDURAI_HUB.maxRadiusKm) {
            mapRef.current.fitBounds(
              circleRef.current.getBounds().extend([lat, lng]),
              { padding: [28, 28], maxZoom: 14 }
            );
          } else {
            mapRef.current.flyTo([lat, lng], 14, { duration: 0.6 });
          }
        }
      },
      () => {
        setIsLocating(false);
        setGeoError('Could not read your device location. Please tap or drag the pin on the map.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleConfirm = () => {
    if (!isInsideRadius) return;
    onConfirm({
      lat: pinnedCoords.lat,
      lng: pinnedCoords.lng,
      distanceKm,
      formatted: formatGpsCoordinates(pinnedCoords.lat, pinnedCoords.lng),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-zone-map-title"
    >
      <div
        className="bg-white rounded-3xl border border-[#e5e2e1] shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[92dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#006a3b] to-[#268451] px-5 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="delivery-zone-map-title"
                className="text-sm sm:text-base font-extrabold truncate"
              >
                Pin Your Delivery Location
              </h3>
              <p className="text-[11px] text-emerald-100 truncate">
                Tap or drag the pin inside the 6 km Perundurai delivery circle
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Map Controls Strip */}
        <div className="px-4 py-2.5 bg-[#f6f3f2] border-b border-[#e5e2e1] flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 text-[11px] font-bold text-[#3f4941]">
            <span className="inline-block w-3 h-3 rounded-full border-2 border-dashed border-[#006a3b] bg-emerald-500/20" />
            <span>6 km radius around Perundurai</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRecenter}
              className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-[#e5e2e1] text-[#3f4941] hover:text-[#006a3b] text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>6 km Zone</span>
            </button>

            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={isLocating}
              className="px-2.5 py-1.5 rounded-lg bg-[#006a3b] hover:bg-[#268451] disabled:opacity-70 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Locate className="w-3.5 h-3.5" />
              )}
              <span>{isLocating ? 'Locating...' : 'Use My Location'}</span>
            </button>
          </div>
        </div>

        {/* Interactive Leaflet Map */}
        <div className="relative w-full h-[340px] sm:h-[400px] bg-[#e8f2ea] shrink-0">
          <div
            ref={mapContainerRef}
            className="w-full h-full relative z-0 [&_.leaflet-tile]:!max-w-none [&_.leaflet-tile]:!max-h-none"
          />

          {/* Subtle top-left helper hint */}
          <div className="pointer-events-none absolute top-3 left-14 z-[400] px-2.5 py-1 rounded-lg bg-white/95 border border-[#e5e2e1] shadow-sm text-[10px] font-bold text-[#1c1b1b] flex items-center gap-1.5">
            <Navigation className="w-3 h-3 text-[#006a3b]" />
            <span>Tap anywhere or drag pin</span>
          </div>
        </div>

        {/* Status & Actions Footer */}
        <div className="p-4 space-y-3 bg-white border-t border-[#e5e2e1] overflow-y-auto">
          {geoError && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{geoError}</span>
            </div>
          )}

          {/* Distance Validation Bar */}
          <div
            className={`p-3 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              isInsideRadius
                ? 'bg-emerald-50 border-emerald-200 text-[#006a3b]'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <div className="flex items-start gap-2">
              {isInsideRadius ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="text-xs leading-snug">
                <p className="font-extrabold">
                  {isInsideRadius
                    ? `Inside 6 km delivery range (${distanceKm.toFixed(2)} km from hub)`
                    : `Outside 6 km delivery range (${distanceKm.toFixed(2)} km from hub)`}
                </p>
                <p className="text-[11px] opacity-85 font-medium">
                  {isInsideRadius
                    ? 'Great! Your pinned location qualifies for Perundurai express delivery.'
                    : `Please move the pin inside the green 6 km Perundurai circle (max ${PERUNDURAI_HUB.maxRadiusKm} km).`}
                </p>
              </div>
            </div>

            <div className="px-2.5 py-1.5 rounded-xl bg-white/90 border border-black/5 text-[11px] font-mono font-bold text-[#1c1b1b] shrink-0 self-start sm:self-center">
              {formatGpsCoordinates(pinnedCoords.lat, pinnedCoords.lng)}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#3f4941] text-xs font-bold cursor-pointer transition-colors"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleConfirm}
              disabled={!isInsideRadius}
              className="flex-[1.6] py-2.5 px-4 rounded-xl bg-[#006a3b] hover:bg-[#268451] disabled:bg-[#becabe] disabled:text-white/90 disabled:cursor-not-allowed text-white text-xs font-extrabold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Pinned Location</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
