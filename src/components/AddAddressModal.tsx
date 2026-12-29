import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SavedAddress } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  MapPin, 
  Home, 
  Briefcase, 
  Navigation, 
  CheckCircle2, 
  Building2, 
  Compass,
  Locate,
  Loader2,
  RefreshCw,
  Crosshair,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface HubLocationInfo {
  name: string;
  aliases: string[];
  lat: number;
  lng: number;
  pincodePrefixes: string[];
  maxRadiusKm: number;
}

const KNOWN_HUBS: Record<string, HubLocationInfo> = {
  perundurai: {
    name: 'perundurai, TN',
    aliases: ['perundurai', 'erode', 'thevur', 'thindal', 'bhavani', 'chennimalai', 'kunnathur', 'nasiyanur', 'vijayamangalam', 'vellode', 'sanitorium', 'sipcot'],
    lat: 11.2750,
    lng: 77.5830,
    pincodePrefixes: ['638'],
    maxRadiusKm: 6
  },
  salem: {
    name: 'Salem, TN',
    aliases: ['salem', 'suramangalam', 'omlur', 'attur', 'metturs', 'yercaud', 'kondalampatti', 'ammapet'],
    lat: 11.6643,
    lng: 78.1460,
    pincodePrefixes: ['636'],
    maxRadiusKm: 6
  },
  chennai: {
    name: 'Chennai, TN',
    aliases: ['chennai', 'madras', 'velachery', 'anna nagar', 'tambaram', 'adyar', 'guindy', 't nagar', 'mylapore', 'porur'],
    lat: 13.0827,
    lng: 80.2707,
    pincodePrefixes: ['600'],
    maxRadiusKm: 6
  },
  coimbatore: {
    name: 'Coimbatore, TN',
    aliases: ['coimbatore', 'kovai', 'peelamedu', 'rs puram', 'gandhipuram', 'singanallur', 'saravanampatti'],
    lat: 11.0168,
    lng: 76.9558,
    pincodePrefixes: ['641'],
    maxRadiusKm: 6
  },
  bengaluru: {
    name: 'Bengaluru, KA',
    aliases: ['bengaluru', 'bangalore', 'indiranagar', 'koramangala', 'whitefield', 'hsr layout', 'jayanagar', 'electronic city'],
    lat: 12.9716,
    lng: 77.5946,
    pincodePrefixes: ['560'],
    maxRadiusKm: 6
  },
  hyderabad: {
    name: 'Hyderabad, TS',
    aliases: ['hyderabad', 'secunderabad', 'hitec city', 'gachibowli', 'madhapur', 'jubilee hills', 'banjara hills', 'kondapur'],
    lat: 17.3850,
    lng: 78.4867,
    pincodePrefixes: ['500'],
    maxRadiusKm: 6
  },
  mumbai: {
    name: 'Mumbai, MH',
    aliases: ['mumbai', 'bombay', 'bandra', 'andheri', 'juhu', 'powai', 'colaba', 'thane', 'navi mumbai'],
    lat: 19.0760,
    lng: 72.8777,
    pincodePrefixes: ['400'],
    maxRadiusKm: 6
  },
  san_francisco: {
    name: 'San Francisco, CA',
    aliases: ['san francisco', 'sf', 'mission', 'soma', 'richmond', 'sunset', 'marina', 'fidi', 'nob hill'],
    lat: 37.7749,
    lng: -122.4194,
    pincodePrefixes: ['941'],
    maxRadiusKm: 6
  }
};

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180);
}

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function parseCoordinatesFromLink(url: string): { lat: number; lng: number } | null {
  if (!url) return null;
  const qMatch = url.match(/[?&]q=([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)/i);
  if (qMatch) {
    return { lat: parseFloat(qMatch[1]), lng: parseFloat(qMatch[2]) };
  }
  const atMatch = url.match(/@([+-]?\d+(?:\.\d+)?),([+-]?\d+(?:\.\d+)?)/);
  if (atMatch) {
    return { lat: parseFloat(atMatch[1]), lng: parseFloat(atMatch[2]) };
  }
  const slashMatch = url.match(/\/([+-]?\d{1,2}\.\d+),([+-]?\d{1,3}\.\d+)/);
  if (slashMatch) {
    return { lat: parseFloat(slashMatch[1]), lng: parseFloat(slashMatch[2]) };
  }
  return null;
}

function getActiveHubInfo(currentLocationStr: string): HubLocationInfo {
  const lower = currentLocationStr.toLowerCase();
  for (const [key, hub] of Object.entries(KNOWN_HUBS)) {
    if (lower.includes(key.replace('_', ' ')) || lower.includes(hub.name.toLowerCase().split(',')[0])) {
      return hub;
    }
  }
  return KNOWN_HUBS.perundurai;
}

function checkIsWithinDeliveryRadius(
  hub: HubLocationInfo,
  gps: { lat: number; lng: number } | null,
  link: string,
  cityText: string,
  pincodeText: string,
  streetText: string
): { isWithin: boolean; reason?: string; distanceKm?: number } {
  // 1. Check GPS coordinates if marked
  if (gps && typeof gps.lat === 'number' && typeof gps.lng === 'number') {
    const dist = calculateDistanceKm(gps.lat, gps.lng, hub.lat, hub.lng);
    if (dist > hub.maxRadiusKm) {
      return {
        isWithin: false,
        reason: `GPS coordinates are ${dist.toFixed(1)} km away from ${hub.name} (Max delivery radius: ${hub.maxRadiusKm} km).`,
        distanceKm: dist
      };
    }
    return { isWithin: true, distanceKm: dist };
  }

  // 2. Check location map link coordinates
  const linkCoords = parseCoordinatesFromLink(link);
  if (linkCoords) {
    const dist = calculateDistanceKm(linkCoords.lat, linkCoords.lng, hub.lat, hub.lng);
    if (dist > hub.maxRadiusKm) {
      return {
        isWithin: false,
        reason: `Location link is ${dist.toFixed(1)} km away from ${hub.name} (Max delivery radius: ${hub.maxRadiusKm} km).`,
        distanceKm: dist
      };
    }
    return { isWithin: true, distanceKm: dist };
  }

  // 3. Text address validation (City, Pincode, Street)
  const cleanPin = pincodeText.trim();
  const cleanCity = cityText.trim().toLowerCase();
  const cleanStreet = streetText.trim().toLowerCase();
  const combinedText = `${cleanCity} ${cleanStreet} ${cleanPin}`;

  const hasMatchingPin = hub.pincodePrefixes.some((prefix) => cleanPin.startsWith(prefix));
  const hasMatchingAlias = hub.aliases.some((alias) => combinedText.includes(alias.toLowerCase()));

  // Check if another distinct hub's region or pincode was explicitly entered
  for (const [, otherHub] of Object.entries(KNOWN_HUBS)) {
    if (otherHub.name.toLowerCase() !== hub.name.toLowerCase()) {
      const otherPinMatch = otherHub.pincodePrefixes.some((prefix) => cleanPin.startsWith(prefix));
      const otherAliasMatch = otherHub.aliases.some((alias) => combinedText.includes(alias.toLowerCase()));
      if ((otherPinMatch || otherAliasMatch) && !hasMatchingPin && !hasMatchingAlias) {
        return {
          isWithin: false,
          reason: `Entered address is in ${otherHub.name}, which is outside ${hub.name} delivery radius.`
        };
      }
    }
  }

  if (cleanPin.length >= 5 && !hasMatchingPin && !hasMatchingAlias) {
    return {
      isWithin: false,
      reason: `Pincode ${cleanPin} is outside ${hub.name} delivery radius.`
    };
  }

  return { isWithin: true };
}

export const AddAddressModal: React.FC = () => {
  const { 
    isAddAddressModalOpen, 
    closeAddAddressModal, 
    addAddress, 
    currentLocation, 
    showToast 
  } = useApp();

  const activeHub = getActiveHubInfo(currentLocation);

  const [addressType, setAddressType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [flatNo, setFlatNo] = useState('');
  const [streetArea, setStreetArea] = useState('');
  const [city, setCity] = useState(currentLocation.split(',')[0] || 'perundurai');
  const [pincode, setPincode] = useState(activeHub.pincodePrefixes[0] ? `${activeHub.pincodePrefixes[0]}052` : '638052');
  const [locationLink, setLocationLink] = useState('');
  const [isDefault, setIsDefault] = useState(true);

  // GPS Marking State
  const [isLocating, setIsLocating] = useState(false);
  const [gpsMarking, setGpsMarking] = useState<{
    lat: number;
    lng: number;
    accuracy?: number;
    addressLabel?: string;
  } | null>(null);

  if (!isAddAddressModalOpen) return null;

  // Map GPS coordinates locally to active hub delivery zone (no third-party external API calls)
  const reverseGeocode = async (lat: number, lng: number) => {
    const defaultCity = activeHub.name.split(',')[0].trim() || 'Hub Zone';
    const zoneHint = `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
    setStreetArea(`Green Valley Sector (${zoneHint}), ${defaultCity}`);
    setCity(defaultCity);
    setPincode(`${activeHub.pincodePrefixes[0] || '638'}052`);
    return `Green Valley Sector, ${defaultCity}`;
  };

  // Trigger GPS detection and pin marking with Hub Delivery Radius Check
  const handleDetectGpsLocation = () => {
    setIsLocating(true);

    if (!('geolocation' in navigator)) {
      // Fallback to active hub coordinates
      const fallbackLat = activeHub.lat + 0.005;
      const fallbackLng = activeHub.lng + 0.005;
      setGpsMarking({
        lat: Number(fallbackLat.toFixed(6)),
        lng: Number(fallbackLng.toFixed(6)),
        accuracy: 5,
        addressLabel: `${activeHub.name} Hub Zone`
      });
      setLocationLink(`https://www.google.com/maps?q=${fallbackLat.toFixed(6)},${fallbackLng.toFixed(6)}`);
      reverseGeocode(fallbackLat, fallbackLng);
      setIsLocating(false);
      showToast(`GPS marked at ${activeHub.name} dispatch location (±5m)`, 'info');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        const formattedLat = Number(latitude.toFixed(6));
        const formattedLng = Number(longitude.toFixed(6));

        // Check if detected GPS location is within the active hub's delivery radius
        const radiusCheck = checkIsWithinDeliveryRadius(
          activeHub,
          { lat: formattedLat, lng: formattedLng },
          '',
          '',
          '',
          ''
        );

        if (!radiusCheck.isWithin) {
          setIsLocating(false);
          closeAddAddressModal();
          showToast(`The address is not inside the hub's delivery radius. (${activeHub.name} - Max ${activeHub.maxRadiusKm} km)`, 'warning');
          return;
        }

        const detectedLabel = await reverseGeocode(formattedLat, formattedLng);

        setGpsMarking({
          lat: formattedLat,
          lng: formattedLng,
          accuracy: Math.round(accuracy),
          addressLabel: detectedLabel || 'Detected GPS Location'
        });

        setLocationLink(`https://www.google.com/maps?q=${formattedLat},${formattedLng}`);
        setIsLocating(false);
        showToast(`📍 GPS Marked inside ${activeHub.name} radius! Accuracy: ±${Math.round(accuracy)}m`, 'success');
      },
      async (err) => {
        console.warn('Geolocation failed or permission denied, using hub GPS coordinates:', err);
        const defaultLat = Number((activeHub.lat + 0.002).toFixed(6));
        const defaultLng = Number((activeHub.lng + 0.002).toFixed(6));
        const label = await reverseGeocode(defaultLat, defaultLng);

        setGpsMarking({
          lat: defaultLat,
          lng: defaultLng,
          accuracy: 8,
          addressLabel: label || `${activeHub.name} Dispatch Zone`
        });

        setLocationLink(`https://www.google.com/maps?q=${defaultLat},${defaultLng}`);
        setIsLocating(false);
        showToast(`📍 GPS location marked at ${activeHub.name} (${defaultLat}, ${defaultLng})`, 'info');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  // Adjust GPS pin manually by clicking on the interactive map grid
  const handleMapPinClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const baseLat = gpsMarking ? gpsMarking.lat : activeHub.lat;
    const baseLng = gpsMarking ? gpsMarking.lng : activeHub.lng;

    const latDelta = ((rect.height / 2 - y) / rect.height) * 0.008;
    const lngDelta = ((x - rect.width / 2) / rect.width) * 0.008;

    const newLat = Number((baseLat + latDelta).toFixed(6));
    const newLng = Number((baseLng + lngDelta).toFixed(6));

    // Check delivery radius
    const radiusCheck = checkIsWithinDeliveryRadius(
      activeHub,
      { lat: newLat, lng: newLng },
      '',
      '',
      '',
      ''
    );

    if (!radiusCheck.isWithin) {
      closeAddAddressModal();
      showToast(`The address is not inside the hub's delivery radius. (${activeHub.name} - Max ${activeHub.maxRadiusKm} km)`, 'warning');
      return;
    }

    setGpsMarking({
      lat: newLat,
      lng: newLng,
      accuracy: 3,
      addressLabel: 'Marked on GPS Map'
    });

    setLocationLink(`https://www.google.com/maps?q=${newLat},${newLng}`);
    reverseGeocode(newLat, newLng);
    showToast(`📍 Delivery GPS pin placed at: ${newLat}, ${newLng}`, 'info');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!flatNo.trim() && !gpsMarking) {
      showToast('Please enter House/Flat No or use GPS marking', 'warning');
      return;
    }

    if (!streetArea.trim() || !city.trim() || !pincode.trim()) {
      showToast('Please fill in all required address fields', 'warning');
      return;
    }

    // Comprehensive Delivery Radius Check across GPS, Link, and Text Address
    const radiusCheck = checkIsWithinDeliveryRadius(
      activeHub,
      gpsMarking,
      locationLink.trim(),
      city.trim(),
      pincode.trim(),
      streetArea.trim()
    );

    if (!radiusCheck.isWithin) {
      closeAddAddressModal();
      showToast(`The address is not inside the hub's delivery radius. (${activeHub.name} - Max ${activeHub.maxRadiusKm} km)`, 'warning');
      return;
    }

    const housePart = flatNo.trim() ? `${flatNo.trim()}, ` : '';
    const fullAddress = `${housePart}${streetArea.trim()}, ${city.trim()} ${pincode.trim()}`;

    const newAddressObj: SavedAddress = {
      id: `addr-${Date.now()}`,
      type: addressType,
      address: fullAddress,
      locationLink: locationLink.trim(),
      isDefault: isDefault
    };

    const saved = await addAddress(newAddressObj);
    if (saved) {
      closeAddAddressModal();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-lg bg-white rounded-3xl border border-[#e5e2e1] shadow-2xl overflow-hidden my-auto"
        >
          
          {/* Top Header */}
          <div className="bg-[#006a3b] text-white p-5 sm:p-6 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 text-emerald-200 flex items-center justify-center font-bold">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg">Add Delivery Address</h3>
                <p className="text-xs text-emerald-100 font-medium">Choose location via GPS marking or type address</p>
              </div>
            </div>

            <button
              onClick={closeAddAddressModal}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 max-h-[78vh] overflow-y-auto custom-scrollbar">
            
            {/* GPS LOCATION PICKER / MARKING CARD */}
            <div className="bg-emerald-50/70 border-2 border-dashed border-[#006a3b]/40 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-[#006a3b] text-white flex items-center justify-center">
                    <Crosshair className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-[#1c1b1b]">GPS Location Marking</h4>
                    <p className="text-[10px] text-[#6f7a70]">Auto-detect or pin your exact location</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDetectGpsLocation}
                  disabled={isLocating}
                  className="px-3.5 py-2 rounded-xl bg-[#006a3b] hover:bg-[#268451] active:scale-95 text-white font-extrabold text-xs shadow-xs flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-70"
                >
                  {isLocating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Detecting...</span>
                    </>
                  ) : (
                    <>
                      <Locate className="w-3.5 h-3.5" />
                      <span>Use Current GPS</span>
                    </>
                  )}
                </button>
              </div>

              {/* Interactive Visual GPS Map Pin Marking Canvas */}
              <div 
                onClick={handleMapPinClick}
                className="relative h-36 w-full rounded-xl overflow-hidden border border-[#006a3b]/20 bg-[#e8f2ea] cursor-crosshair group shadow-inner"
                title="Click anywhere on the map to place your delivery GPS pin"
              >
                {/* Visual OpenStreetMap / Grid Pattern */}
                <div 
                  className="absolute inset-0 opacity-80"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, #006a3b15 1px, transparent 1px),
                      linear-gradient(to bottom, #006a3b15 1px, transparent 1px)
                    `,
                    backgroundSize: '24px 24px'
                  }}
                />

                {/* Road graphics simulation for realistic visual map */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40">
                  <path d="M -20,70 Q 120,40 250,90 T 520,60" fill="none" stroke="#006a3b" strokeWidth="8" strokeLinecap="round" />
                  <path d="M 140,-10 L 170,160" fill="none" stroke="#fb7800" strokeWidth="6" strokeLinecap="round" />
                  <path d="M 300,160 Q 330,80 420,-10" fill="none" stroke="#006a3b" strokeWidth="5" strokeLinecap="round" />
                </svg>

                {/* Live Marked Pin */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="relative flex flex-col items-center">
                    {/* Pulsing Radar Ring */}
                    <div className="absolute w-12 h-12 rounded-full bg-[#006a3b]/20 animate-ping" />
                    
                    {/* Pin Head */}
                    <div className="w-9 h-9 rounded-2xl bg-[#006a3b] text-white flex items-center justify-center shadow-lg border-2 border-white z-10 animate-bounce">
                      <MapPin className="w-5 h-5" />
                    </div>

                    {/* Pin Tag */}
                    <div className="mt-1 px-2 py-0.5 rounded-md bg-[#1c1b1b] text-white text-[9px] font-bold shadow-md whitespace-nowrap z-10">
                      {gpsMarking ? `GPS: ${gpsMarking.lat.toFixed(4)}, ${gpsMarking.lng.toFixed(4)}` : '📍 Tap to mark delivery pin'}
                    </div>
                  </div>
                </div>

                {/* Top overlay badge */}
                <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-white/90 backdrop-blur-xs border border-[#e5e2e1] text-[10px] font-bold text-[#1c1b1b] flex items-center gap-1">
                  <Compass className="w-3 h-3 text-[#006a3b]" />
                  <span>Tap map to mark pin</span>
                </div>

                {gpsMarking && (
                  <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-emerald-800 text-white text-[9px] font-bold flex items-center gap-1 shadow-sm">
                    <CheckCircle2 className="w-3 h-3 text-emerald-300" />
                    <span>GPS Marked (±{gpsMarking.accuracy || 4}m)</span>
                  </div>
                )}
              </div>

              {/* Status info bar when GPS is marked */}
              {gpsMarking && (
                <div className="p-2.5 rounded-xl bg-white border border-[#006a3b]/30 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#006a3b] shrink-0" />
                    <div>
                      <p className="font-extrabold text-[#1c1b1b] text-[11px]">
                        Marked GPS: {gpsMarking.lat}, {gpsMarking.lng}
                      </p>
                      <p className="text-[10px] text-[#6f7a70]">
                        {gpsMarking.addressLabel || 'Coordinates locked for 1-hour delivery'}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`https://www.google.com/maps?q=${gpsMarking.lat},${gpsMarking.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#006a3b] transition-colors"
                    title="Open in Google Maps"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Location Link (Auto-populated from GPS or manually entered) */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-[#1c1b1b] block">
                  Location Map Link (Google Maps GPS URL)
                </label>
                {locationLink && (
                  <span className="text-[10px] text-[#006a3b] font-bold flex items-center gap-0.5">
                    <Sparkles className="w-3 h-3" /> Auto-linked from GPS
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="url"
                  value={locationLink}
                  onChange={(e) => setLocationLink(e.target.value)}
                  placeholder="e.g. https://maps.google.com/?q=11.4568,77.7224"
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                />
                <Navigation className="w-4 h-4 text-[#006a3b] absolute left-3 top-3" />
              </div>
              <p className="text-[10px] text-[#6f7a70] mt-1">This gives our EV delivery rider exact turn-by-turn routing.</p>
            </div>

            {/* Address Type Selector */}
            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-2">Save Address As</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setAddressType('Home')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    addressType === 'Home'
                      ? 'bg-[#006a3b] text-white border-[#006a3b] shadow-xs'
                      : 'bg-[#f6f3f2] text-[#3f4941] border-[#e5e2e1] hover:bg-[#eae7e7]'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Home</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAddressType('Work')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    addressType === 'Work'
                      ? 'bg-[#006a3b] text-white border-[#006a3b] shadow-xs'
                      : 'bg-[#f6f3f2] text-[#3f4941] border-[#e5e2e1] hover:bg-[#eae7e7]'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Work</span>
                </button>

                <button
                  type="button"
                  onClick={() => setAddressType('Other')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    addressType === 'Other'
                      ? 'bg-[#006a3b] text-white border-[#006a3b] shadow-xs'
                      : 'bg-[#f6f3f2] text-[#3f4941] border-[#e5e2e1] hover:bg-[#eae7e7]'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  <span>Other</span>
                </button>
              </div>
            </div>

            {/* Flat / House No */}
            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                House / Flat / Suite No. {!gpsMarking && '*'}
              </label>
              <input
                type="text"
                required={!gpsMarking}
                value={flatNo}
                onChange={(e) => setFlatNo(e.target.value)}
                placeholder="e.g. Flat 4B, Sunset Towers or Plot #14"
                className="w-full px-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
              />
            </div>

            {/* Street / Area */}
            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                Street / Area / Landmark *
              </label>
              <input
                type="text"
                required
                value={streetArea}
                onChange={(e) => setStreetArea(e.target.value)}
                placeholder="e.g. Green Valley Layout, Near HighTech Park"
                className="w-full px-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
              />
            </div>

            {/* City & Pincode Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  City / Region *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Perundurai or Salem"
                  className="w-full px-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  Pincode / ZIP Code *
                </label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g. 638052 or 636001"
                  className="w-full px-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                />
              </div>
            </div>

            {/* Default Checkbox */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="isDefaultAddr"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded text-[#006a3b] focus:ring-[#006a3b] cursor-pointer"
              />
              <label htmlFor="isDefaultAddr" className="text-xs text-[#3f4941] font-medium cursor-pointer">
                Set as default address for future orders
              </label>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-3 border-t border-[#e5e2e1]">
              <button
                type="button"
                onClick={closeAddAddressModal}
                className="flex-1 py-3 px-4 rounded-xl bg-[#f6f3f2] hover:bg-[#eae7e7] text-[#3f4941] font-bold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save & Deliver Here</span>
              </button>
            </div>

          </form>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};

