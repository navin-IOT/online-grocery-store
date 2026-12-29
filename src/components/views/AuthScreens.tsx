import React, { useMemo, useState } from 'react';
import { useApp, UserRole } from '../../context/AppContext';
import {
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  MapPin,
  Phone,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Info,
  X,
  Copy,
  Check,
  Truck,
} from 'lucide-react';
import { AppLogo } from '../common/AppLogo';
import {
  DeliveryZoneMapModal,
  PERUNDURAI_HUB,
  calculateDistanceKm,
  formatGpsCoordinates,
  parseGpsCoordinates,
} from '../common/DeliveryZoneMapModal';

interface DemoAccountInfo {
  role: UserRole;
  roleLabel: string;
  fullName: string;
  email: string;
  password: string;
}

const DEMO_ACCOUNTS: DemoAccountInfo[] = [
  {
    role: 'admin',
    roleLabel: 'Admin',
    fullName: 'NAVIN S',
    email: 'navinesec63@gmail.com',
    password: 'admin@123',
  },
  {
    role: 'driver',
    roleLabel: 'Delivery Partner',
    fullName: 'driver',
    email: 'driver@frutgo.in',
    password: 'driver@123',
  },
];

export type AuthPortalTarget = 'admin' | 'driver' | 'storefront';

interface AuthScreensProps {
  portal?: AuthPortalTarget;
  initialRole?: UserRole;
  targetViewAfterLogin?: string;
}

function readPortalFromQuery(): AuthPortalTarget | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = (params.get('portal') || params.get('redirect') || '').trim().toLowerCase();
  if (raw === 'admin' || raw === 'driver' || raw === 'storefront') {
    return raw;
  }
  return null;
}

export const AuthScreens: React.FC<AuthScreensProps> = ({
  portal,
  initialRole,
  targetViewAfterLogin,
}) => {
  const {
    setCurrentView,
    signInWithSupabase,
    signUpWithSupabase,
    isSupabaseConfigured,
    supabaseConfigError,
    authLoading,
    showToast,
    t,
    currentLocation,
    hubs,
  } = useApp();

  const requestedPortal = useMemo<AuthPortalTarget>(() => {
    if (portal) return portal;
    const fromQuery = readPortalFromQuery();
    if (fromQuery) return fromQuery;
    if (initialRole === 'admin') return 'admin';
    if (initialRole === 'driver') return 'driver';
    return 'storefront';
  }, [portal, initialRole]);

  const isStaffPortalRedirect = requestedPortal === 'admin' || requestedPortal === 'driver';

  const [showPassword, setShowPassword] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Input states (no hardcoded passwords or demo credential autofill)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [pincode, setPincode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopyField = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1600);
  };

  const handleUseDemoAccount = (acct: DemoAccountInfo) => {
    setAuthMode('login');
    setEmail(acct.email);
    setPassword(acct.password);
    setErrorMsg('');
    setShowDemoModal(false);
    showToast(`${acct.roleLabel} demo credentials filled.`, 'info');
  };

  // GPS Location checking for customer registration
  const defaultHub = PERUNDURAI_HUB.name;
  const [gpsInput, setGpsInput] = useState(
    formatGpsCoordinates(PERUNDURAI_HUB.lat, PERUNDURAI_HUB.lng)
  );
  const [isLocationVerified, setIsLocationVerified] = useState(false);
  const [verifiedHubName, setVerifiedHubName] = useState<string>(defaultHub);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const handleVerifyLocation = (overrideInput?: string) => {
    const raw = (overrideInput ?? gpsInput).trim();
    if (!raw) {
      setIsLocationVerified(false);
      setErrorMsg('Please enter valid GPS coordinates (e.g. 11.2750° N, 77.5830° E)');
      return;
    }

    const coords = parseGpsCoordinates(raw);
    if (!coords) {
      setIsLocationVerified(false);
      setErrorMsg(
        'Invalid coordinate format. Use e.g. 11.2750° N, 77.5830° E or pin your location on the map.'
      );
      return;
    }

    const distKm = calculateDistanceKm(
      coords.lat,
      coords.lng,
      PERUNDURAI_HUB.lat,
      PERUNDURAI_HUB.lng
    );

    if (distKm > PERUNDURAI_HUB.maxRadiusKm) {
      setIsLocationVerified(false);
      const msg = `Selected location is ${distKm.toFixed(2)} km away from ${PERUNDURAI_HUB.name} (outside the ${PERUNDURAI_HUB.maxRadiusKm} km delivery radius).`;
      setErrorMsg(msg);
      showToast(msg, 'warning');
      return;
    }

    setErrorMsg('');
    setIsLocationVerified(true);
    setVerifiedHubName(PERUNDURAI_HUB.name);
    showToast(
      `Location verified (${distKm.toFixed(2)} km from ${PERUNDURAI_HUB.name} hub).`,
      'success'
    );
  };

  const handleMapConfirm = (coords: {
    lat: number;
    lng: number;
    distanceKm: number;
    formatted: string;
  }) => {
    setGpsInput(coords.formatted);
    setErrorMsg('');
    setIsLocationVerified(true);
    setVerifiedHubName(PERUNDURAI_HUB.name);
    setShowMapPicker(false);
    showToast(
      `Pinned location verified (${coords.distanceKm.toFixed(2)} km from ${PERUNDURAI_HUB.name} hub).`,
      'success'
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!isSupabaseConfigured) {
      setErrorMsg(supabaseConfigError || 'Supabase environment variables are missing.');
      return;
    }

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        const res = await signUpWithSupabase({
          email,
          password,
          fullName: fullName || email.split('@')[0],
          phone: mobileNumber,
        });

        if (!res.ok) {
          setErrorMsg(res.error || 'Registration failed.');
          return;
        }

        if (res.needsEmailConfirm) {
          setInfoMsg(
            'Account created! Check your inbox if email confirmation is still enabled in Supabase.'
          );
          setAuthMode('login');
          showToast('Account created successfully.', 'info');
          return;
        }

        showToast('Account registered and signed in!', 'success');
        setCurrentView('home');
        return;
      }

      // Single Supabase email/password sign-in; authorization is always read from public.profiles.role
      const result = await signInWithSupabase(email, password);
      if (!result.ok) {
        setErrorMsg(result.error || 'Invalid login credentials.');
        return;
      }

      if (result.role === 'admin') {
        showToast('Signed in as ADMIN', 'success');
        if (requestedPortal === 'driver') {
          setCurrentView('driver-dashboard');
        } else if (targetViewAfterLogin === 'home') {
          setCurrentView('home');
        } else {
          setCurrentView('admin-dashboard');
        }
      } else if (result.role === 'driver') {
        showToast('Signed in as DELIVERY PARTNER', 'success');
        setCurrentView('driver-dashboard');
      } else {
        showToast('Welcome back!', 'success');
        setCurrentView('home');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[70dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl border border-[#e5e2e1] p-8 text-center space-y-3 shadow-sm max-w-sm w-full">
          <Loader2 className="w-8 h-8 text-[#006a3b] animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#1c1b1b]">Checking authentication session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#fcf9f8] flex items-center justify-center p-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#e5e2e1] shadow-xl overflow-hidden">
        {/* Top Branding Banner */}
        <div className="bg-gradient-to-r from-[#006a3b] via-[#268451] to-[#004d2a] p-6 text-white text-center relative flex flex-col items-center">
          <AppLogo size="lg" className="mb-3" />
          <h2 className="text-xl font-extrabold">
            {authMode === 'login' ? t('auth.login_title') : t('auth.register_title')}
          </h2>
          <p className="text-xs text-emerald-100 mt-1">
            {authMode === 'login'
              ? 'Sign in with your Supabase account to continue'
              : 'Create your account to order fresh orchard produce'}
          </p>
        </div>

        {/* Sign In vs New Registration Toggle (no role picker) */}
        <div className="flex border-b border-[#e5e2e1] bg-emerald-50/50 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => {
              setAuthMode('login');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 text-center cursor-pointer transition-colors ${
              authMode === 'login'
                ? 'bg-white text-[#006a3b] border-b-2 border-[#006a3b]'
                : 'text-[#6f7a70] hover:text-[#1c1b1b]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setErrorMsg('');
            }}
            className={`flex-1 py-2.5 text-center cursor-pointer transition-colors ${
              authMode === 'register'
                ? 'bg-white text-[#006a3b] border-b-2 border-[#006a3b]'
                : 'text-[#6f7a70] hover:text-[#1c1b1b]'
            }`}
          >
            New Registration
          </button>
        </div>

        {/* Subtle contextual helper copy only when arriving from a portal guard on Sign In */}
        {authMode === 'login' && isStaffPortalRedirect && (
          <div className="mx-6 mt-4 px-3 py-2.5 rounded-xl bg-[#f6f3f2] border border-[#e5e2e1] text-[11px] text-[#3f4941] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 text-[#006a3b]" />
            <span>
              Staff &amp; Partner Sign In — access is verified from your Supabase profile role.
            </span>
          </div>
        )}

        {/* Configuration Error Banner */}
        {!isSupabaseConfigured && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{supabaseConfigError}</span>
          </div>
        )}

        {/* Error Notification */}
        {errorMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Info Notification */}
        {infoMsg && (
          <div className="mx-6 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[#006a3b] text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#006a3b] mt-0.5" />
            <span>{infoMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {authMode === 'register' && (
            <div className="space-y-4 border-b border-[#e5e2e1] pb-4">
              <div className="bg-[#f6f3f2] p-4 rounded-2xl border border-[#e5e2e1] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-[#1c1b1b] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#006a3b]" />
                    <span>Step 1: Verify Delivery Range Coordinates *</span>
                  </label>
                  {isLocationVerified && (
                    <span className="text-[10px] font-black bg-emerald-100 text-[#006a3b] px-2 py-0.5 rounded-full">
                      Verified
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <input
                    type="text"
                    value={gpsInput}
                    onChange={(e) => {
                      setGpsInput(e.target.value);
                      setIsLocationVerified(false);
                    }}
                    placeholder="e.g. 11.2750° N, 77.5830° E"
                    className="w-full px-3.5 py-2.5 text-xs bg-white border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-mono focus:border-[#006a3b] outline-hidden"
                  />

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVerifyLocation()}
                      className="flex-1 py-2 px-3 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-xs cursor-pointer transition-colors"
                    >
                      Verify Delivery Range
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition(
                            (pos) => {
                              const formatted = formatGpsCoordinates(
                                pos.coords.latitude,
                                pos.coords.longitude
                              );
                              setGpsInput(formatted);
                              handleVerifyLocation(formatted);
                            },
                            () => {
                              setErrorMsg(
                                'Could not detect your location. Please tap "Pin Location in the Map" to place your pin.'
                              );
                            },
                            { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
                          );
                        } else {
                          setErrorMsg(
                            'Geolocation is not supported in this browser. Please pin your location on the map.'
                          );
                        }
                      }}
                      className="px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-[#006a3b]/30 text-[#006a3b] font-bold text-xs cursor-pointer"
                    >
                      Auto-Detect
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowMapPicker(true)}
                    className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-emerald-50 border border-[#006a3b]/40 text-[#006a3b] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-colors"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Pin Location in the Map</span>
                  </button>
                </div>

                {isLocationVerified ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-xs text-[#006a3b] font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Location verified! Inside {verifiedHubName} express delivery range.
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-[#6f7a70]">
                    Verify your GPS coordinates to confirm express delivery availability.
                  </p>
                )}
              </div>
            </div>
          )}

          {authMode === 'register' && !isLocationVerified && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Please verify your GPS coordinates above to unlock registration.</span>
            </div>
          )}

          {(authMode === 'login' || isLocationVerified) && (
            <>
              {authMode === 'register' && (
                <>
                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                      {t('auth.full_name')}
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                      Mobile / Phone Number *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                      <input
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="+91 XXXXX XXXXX"
                        className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  {t('auth.email')}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                  />
                </div>
              </div>

              {authMode === 'register' && (
                <div>
                  <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                    {t('auth.pincode')}
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="e.g. 636001"
                      className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">
                  {t('auth.password')} *
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full pl-10 pr-10 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6f7a70] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={isSubmitting || !isSupabaseConfigured}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#006a3b] hover:bg-[#268451] disabled:opacity-60 disabled:cursor-not-allowed text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>
                  {authMode === 'login' ? t('auth.submit_login') : t('auth.submit_register')}
                </span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {authMode === 'login' && (
            <p className="text-center text-[11px] text-[#6f7a70] pt-0.5">
              Staff / Partner access is role-gated
            </p>
          )}

          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="w-full py-2 text-xs font-bold text-[#6f7a70] hover:text-[#006a3b] cursor-pointer transition-colors"
          >
            ← Back to Storefront
          </button>

          {authMode === 'login' && (
            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="w-full py-2 px-3 rounded-xl border border-[#e5e2e1] bg-[#f6f3f2] hover:bg-emerald-50 hover:border-[#006a3b]/40 text-[#3f4941] hover:text-[#006a3b] text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Info className="w-3.5 h-3.5" />
              <span>Demo Login Info</span>
            </button>
          )}
        </form>
      </div>

      {/* Demo Accounts Info Popup */}
      {showDemoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowDemoModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-accounts-title"
        >
          <div
            className="bg-white rounded-3xl border border-[#e5e2e1] shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-gradient-to-r from-[#006a3b] to-[#268451] px-5 py-4 text-white flex items-center justify-between">
              <div>
                <h3 id="demo-accounts-title" className="text-sm font-extrabold">
                  Demo Login Accounts
                </h3>
                <p className="text-[11px] text-emerald-100">
                  Accounts from your Supabase profiles table
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                aria-label="Close popup"
                className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[65dvh] overflow-y-auto">
              {DEMO_ACCOUNTS.map((acct) => {
                const isAdmin = acct.role === 'admin';
                const emailKey = `${acct.email}-email`;
                const passKey = `${acct.email}-pass`;
                return (
                  <div
                    key={acct.email}
                    className="p-3.5 rounded-2xl border border-[#e5e2e1] bg-[#fcf9f8] space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                            isAdmin
                              ? 'bg-[#006a3b]/10 text-[#006a3b]'
                              : 'bg-[#fb7800]/10 text-[#fb7800]'
                          }`}
                        >
                          {isAdmin ? (
                            <ShieldCheck className="w-4 h-4" />
                          ) : (
                            <Truck className="w-4 h-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#1c1b1b] truncate">
                            {acct.fullName}
                          </p>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#6f7a70]">
                            {acct.roleLabel}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleUseDemoAccount(acct)}
                        className="px-3 py-1.5 rounded-lg bg-[#006a3b] hover:bg-[#268451] text-white text-[11px] font-bold shrink-0 cursor-pointer transition-colors"
                      >
                        Use Credentials
                      </button>
                    </div>

                    <div className="grid grid-cols-[68px_1fr_auto] items-center gap-2 text-[11px] bg-white border border-[#e5e2e1] rounded-xl px-2.5 py-2">
                      <span className="font-bold text-[#6f7a70]">Login ID</span>
                      <span className="font-mono text-[#1c1b1b] truncate">{acct.email}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyField(emailKey, acct.email)}
                        aria-label={`Copy ${acct.email}`}
                        className="p-1 rounded-md hover:bg-[#f6f3f2] text-[#6f7a70] hover:text-[#006a3b] cursor-pointer"
                      >
                        {copiedField === emailKey ? (
                          <Check className="w-3.5 h-3.5 text-[#006a3b]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-[68px_1fr_auto] items-center gap-2 text-[11px] bg-white border border-[#e5e2e1] rounded-xl px-2.5 py-2">
                      <span className="font-bold text-[#6f7a70]">Password</span>
                      <span className="font-mono text-[#1c1b1b] truncate">{acct.password}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyField(passKey, acct.password)}
                        aria-label={`Copy ${acct.roleLabel} password`}
                        className="p-1 rounded-md hover:bg-[#f6f3f2] text-[#6f7a70] hover:text-[#006a3b] cursor-pointer"
                      >
                        {copiedField === passKey ? (
                          <Check className="w-3.5 h-3.5 text-[#006a3b]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}

              <p className="text-[11px] text-[#6f7a70] text-center px-1">
                Demo credentials for testing — make sure matching passwords are set in Supabase Auth and change them before production.
              </p>

              <button
                type="button"
                onClick={() => setShowDemoModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#f6f3f2] hover:bg-[#e5e2e1] text-[#1c1b1b] text-xs font-bold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <DeliveryZoneMapModal
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        initialCoords={parseGpsCoordinates(gpsInput)}
        onConfirm={handleMapConfirm}
      />
    </div>
  );
};
