import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HOTLINKED_IMAGES } from '../../data/mockData';
import { AuthScreens } from './AuthScreens';
import { 
  Truck, 
  MapPin, 
  Navigation, 
  PhoneCall, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  Power, 
  ShieldCheck, 
  Award,
  ChevronRight,
  TrendingUp,
  Map,
  Package,
  Boxes,
  Check,
  Calendar,
  Sparkles,
  CheckSquare,
  Square,
  AlertCircle,
  Loader2,
  RefreshCw,
  Camera,
  Upload,
  X,
} from 'lucide-react';

function compressAvatarToDataUrl(file: File, maxDim = 400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = String(reader.result || '');
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export const DeliveryPartnerPortal: React.FC = () => {
  const {
    userId,
    currentUserEmail,
    currentUserRole,
    authLoading,
    authError,
    dataLoading,
    dataError,
    retrySync,
    isSupabaseConfigured,
    supabaseConfigError,
    driverOnline,
    setDriverOnline,
    driverAssignments,
    acceptAssignment,
    rejectAssignment,
    activeDriverRouteStep,
    setActiveDriverRouteStep,
    orders,
    updateOrderStatus,
    setCurrentView,
    showToast,
    logout,
    currentDriver,
    saladSubscriptions,
    toggleSaladDeliveryForToday,
    userAvatar,
    updateProfileDetails,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'assignments' | 'active-route' | 'salad-subscriptions'>('dashboard');
  const [completedOrdersToday, setCompletedOrdersToday] = useState(12);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [avatarDraft, setAvatarDraft] = useState('');
  const [avatarDraftError, setAvatarDraftError] = useState(false);
  const [isSavingAvatar, setIsSavingAvatar] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-amber-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
          <h2 className="font-extrabold text-base text-[#1c1b1b]">Supabase Configuration Required</h2>
          <p className="text-xs text-[#6f7a70] leading-relaxed">{supabaseConfigError}</p>
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="px-5 py-2.5 rounded-xl bg-[#006a3b] text-white text-xs font-bold cursor-pointer"
          >
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-[#e5e2e1] p-8 text-center space-y-3 shadow-sm">
          <Loader2 className="w-8 h-8 text-[#006a3b] animate-spin mx-auto" />
          <h2 className="font-extrabold text-sm text-[#1c1b1b]">Verifying Delivery Partner Access</h2>
          <p className="text-xs text-[#6f7a70]">Checking Supabase session &amp; profiles.role...</p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="min-h-[75dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 p-8 text-center space-y-4 shadow-sm">
          <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
          <h2 className="font-extrabold text-base text-[#1c1b1b]">Authentication Error</h2>
          <p className="text-xs text-[#6f7a70] leading-relaxed">{authError}</p>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => void retrySync()}
              className="px-4 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => void logout()}
              className="px-4 py-2 rounded-xl border border-[#e5e2e1] text-[#1c1b1b] text-xs font-bold cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!userId || (currentUserRole !== 'driver' && currentUserRole !== 'admin')) {
    return null;
  }

  const timelineSteps = [
    'Order Accepted by Driver',
    'Arrived at Farm Store Hub',
    'Packed & In Transit',
    'Arriving at Customer Door',
    'Delivery Completed'
  ];

  // Find currently active accepted assignment
  const activeAssignment = driverAssignments.find((a) => a.status === 'accepted');
  const pendingAssignments = driverAssignments.filter((a) => a.status === 'pending');

  const partnerName = currentDriver?.name || 'Marcus Miller';
  const partnerVehicle = currentDriver?.vehicleType || 'EV Fleet #42';
  const partnerRating = currentDriver?.rating || 4.92;
  const partnerDeliveries = (currentDriver?.totalDeliveries || 342) + (completedOrdersToday - 12);

  // Weekly orders completed data (no earnings/dollar values)
  const weeklyOrdersData = [
    { day: 'Mon', count: 14 },
    { day: 'Tue', count: 18 },
    { day: 'Wed', count: 11 },
    { day: 'Thu', count: 20 },
    { day: 'Fri', count: 22 },
    { day: 'Sat', count: 28 },
    { day: 'Sun', count: completedOrdersToday }
  ];
  const maxWeeklyOrders = Math.max(...weeklyOrdersData.map((d) => d.count), 30);

  const handleStartTravelling = () => {
    setActiveDriverRouteStep(2); // Step 3: Packed & In Transit
    const matchingOrder = orders.find((o) => o.id === activeAssignment?.id) || orders[0];
    const destination = matchingOrder?.address || 'Customer Delivery Address';
    showToast(`Transit started toward ${destination}`, 'success');
  };

  const handleAdvanceStep = () => {
    if (activeDriverRouteStep < timelineSteps.length - 1) {
      const nextStep = activeDriverRouteStep + 1;
      setActiveDriverRouteStep(nextStep);
      showToast(`Advanced status to: ${timelineSteps[nextStep]}`, 'success');
      
      if (nextStep === timelineSteps.length - 1 && activeAssignment) {
        if (orders.length > 0) {
          updateOrderStatus(orders[0].id, 'DELIVERED');
        }
      }
    } else {
      // Mark delivery finished and clear active route
      if (activeAssignment) {
        rejectAssignment(activeAssignment.id); // resets status or removes active state
        if (orders.length > 0) {
          updateOrderStatus(orders[0].id, 'DELIVERED');
        }
      }
      setCompletedOrdersToday(prev => prev + 1);
      setActiveDriverRouteStep(0);
      showToast('🎉 Delivery completed successfully! Route closed.', 'success');
      setActiveSubTab('dashboard');
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const activeSubscriptions = saladSubscriptions.filter((s) => s.status === 'active');
  const deliveredTodayCount = activeSubscriptions.filter((s) =>
    s.deliveryHistory?.some((h) => h.date === todayStr && h.isDelivered) || s.isDeliveredToday
  ).length;

  return (
    <div className="min-h-[100dvh] bg-[#fcf9f8] pb-24 md:pb-12">
      
      {/* Driver Header Bar */}
      <div className="bg-[#1c1b1b] text-white py-4 px-4 sm:px-8 shadow-md sticky top-16 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setAvatarDraft(userAvatar);
                setAvatarDraftError(false);
                setIsEditingAvatar(true);
              }}
              title="Change profile photo"
              aria-label="Change profile photo"
              className="relative group shrink-0 cursor-pointer"
            >
              {userAvatar && !avatarLoadError ? (
                <img
                  src={userAvatar}
                  alt={partnerName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarLoadError(true)}
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#006a3b] group-hover:opacity-90 transition-opacity"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#006a3b]/30 text-emerald-100 border-2 border-[#006a3b] font-black text-xs tracking-tight flex items-center justify-center group-hover:bg-[#006a3b]/50 transition-colors">
                  FG
                </div>
              )}
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-white text-[#006a3b] flex items-center justify-center border border-[#1c1b1b] shadow-xs">
                <Camera className="w-2.5 h-2.5" />
              </span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-sm sm:text-base">{partnerName}</h1>
                <span className="text-[10px] font-black bg-[#fb7800] px-2 py-0.5 rounded-full">
                  {partnerVehicle}
                </span>
              </div>
              <p className="text-[11px] text-gray-300">★ {partnerRating} Rating • {partnerDeliveries} Orders Completed</p>
            </div>
          </div>

          {/* Availability Toggle */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setDriverOnline(!driverOnline);
                showToast(driverOnline ? 'You are now Offline' : 'You are Online & ready for orders!');
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-bold text-xs cursor-pointer transition-all ${
                driverOnline ? 'bg-[#006a3b] text-white' : 'bg-gray-700 text-gray-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{driverOnline ? 'ONLINE' : 'OFFLINE'}</span>
            </button>

            <button
              onClick={() => setCurrentView('home')}
              className="hidden sm:block text-xs text-gray-300 hover:text-white font-bold px-2.5 py-1 rounded-lg bg-white/10"
            >
              Exit App
            </button>

            <button
              onClick={logout}
              className="text-xs text-rose-300 hover:text-rose-100 font-bold px-2.5 py-1 rounded-lg bg-rose-500/20 flex items-center gap-1 cursor-pointer"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {(dataLoading || dataError) && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-3 text-xs ${
              dataError
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-emerald-50 border-emerald-200 text-[#006a3b]'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {dataError ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              )}
              <span>{dataError || 'Syncing delivery dispatches with Supabase...'}</span>
            </div>
            {dataError && (
              <button
                type="button"
                onClick={() => void retrySync()}
                className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-bold cursor-pointer"
              >
                Retry
              </button>
            )}
          </div>
        )}
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#e5e2e1] pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveSubTab('dashboard')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeSubTab === 'dashboard' ? 'bg-[#006a3b] text-white shadow-xs' : 'bg-white text-[#3f4941] border border-[#e5e2e1]'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveSubTab('assignments')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeSubTab === 'assignments' ? 'bg-[#006a3b] text-white shadow-xs' : 'bg-white text-[#3f4941] border border-[#e5e2e1]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Requests ({pendingAssignments.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('active-route')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeSubTab === 'active-route' ? 'bg-[#006a3b] text-white shadow-xs' : 'bg-white text-[#3f4941] border border-[#e5e2e1]'
            }`}
          >
            <Navigation className="w-4 h-4" />
            <span>Route Map {activeAssignment ? '(Active)' : ''}</span>
          </button>

          <button
            onClick={() => setActiveSubTab('salad-subscriptions')}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeSubTab === 'salad-subscriptions' ? 'bg-[#006a3b] text-white shadow-xs' : 'bg-white text-[#3f4941] border border-[#e5e2e1]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Salad Subscriptions ({deliveredTodayCount}/{activeSubscriptions.length} Delivered Today)</span>
          </button>
        </div>

        {/* Tab 1: Driver Orders Dashboard (No Earnings - Only Order Counts) */}
        {activeSubTab === 'dashboard' && (
          <div className="space-y-6">
            
            {/* Orders Count Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">Today's Completed Orders</span>
                <div className="text-2xl sm:text-3xl font-black text-[#006a3b] my-1">{completedOrdersToday}</div>
                <span className="text-[11px] text-[#268451] font-bold">100% On-Time Deliveries</span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">Weekly Completed Orders</span>
                <div className="text-2xl sm:text-3xl font-black text-[#1c1b1b] my-1">86</div>
                <span className="text-[11px] text-[#fb7800] font-bold">+18% Weekly Surge</span>
              </div>

              <div className="bg-white rounded-3xl p-5 border border-[#e5e2e1] shadow-xs col-span-2 sm:col-span-1">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase">Partner Rating & Deliveries</span>
                <div className="text-2xl sm:text-3xl font-black text-amber-500 my-1">★ {partnerRating}</div>
                <span className="text-[11px] text-[#6f7a70]">{partnerDeliveries} Lifetime Deliveries</span>
              </div>
            </div>

            {/* Weekly Orders Count Chart */}
            <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-[#1c1b1b]">Weekly Orders Completed Breakdown</h3>
                  <p className="text-xs text-[#6f7a70]">Number of fresh fruit crates and produce orders delivered per day</p>
                </div>
                <span className="text-xs font-extrabold text-[#006a3b] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  Total: {weeklyOrdersData.reduce((sum, d) => sum + d.count, 0)} Orders
                </span>
              </div>

              <div className="h-44 flex items-end gap-3 border-b border-[#e5e2e1] pt-6 px-2">
                {weeklyOrdersData.map((item, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <span className="text-[11px] font-black text-[#006a3b]">{item.count}</span>
                    <div
                      className="w-full bg-gradient-to-t from-[#006a3b] to-[#268451] rounded-t-xl transition-all duration-300"
                      style={{ height: `${(item.count / maxWeeklyOrders) * 100}%` }}
                    ></div>
                    <span className="text-[11px] font-bold text-[#6f7a70]">
                      {item.day}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Tab 2: New Assignments Requests */}
        {activeSubTab === 'assignments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-[#1c1b1b]">Available Dispatch Requests</h3>
                <p className="text-xs text-[#6f7a70]">Accept an order request to activate the live delivery map route</p>
              </div>
              <span className="text-xs font-bold bg-emerald-50 text-[#006a3b] px-2.5 py-1 rounded-full border border-emerald-100">
                {pendingAssignments.length} Pending
              </span>
            </div>

            {driverAssignments.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 text-center border border-[#e5e2e1] space-y-2">
                <Package className="w-10 h-10 text-gray-300 mx-auto" />
                <h4 className="font-bold text-sm text-[#1c1b1b]">No Incoming Requests</h4>
                <p className="text-xs text-[#6f7a70]">New orders dispatched from the farm store hub will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {driverAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="bg-white rounded-2xl p-5 border border-[#e5e2e1] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[#fcf9f8] rounded-2xl p-1 border border-[#e5e2e1] shrink-0">
                        <img src={assignment.image} alt="Crate" className="w-full h-full object-cover rounded-xl" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-extrabold text-xs text-[#006a3b]">{assignment.id}</span>
                          {assignment.isExpress && (
                            <span className="px-2 py-0.5 rounded-full bg-[#fb7800] text-white text-[10px] font-black">
                              15-MIN EXPRESS
                            </span>
                          )}
                        </div>

                        <h4 className="font-bold text-xs text-[#1c1b1b]">{assignment.customerName}</h4>
                        <p className="text-xs text-[#6f7a70]">
                          {assignment.distanceKm} km away • Est. {assignment.estimatedMinutes} mins delivery
                        </p>
                        <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-1">
                          📦 1 Fresh Produce Crate • Within Hub Radius
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end border-t sm:border-t-0 border-[#f6f3f2] pt-3 sm:pt-0">
                      {assignment.status === 'accepted' ? (
                        <button
                          onClick={() => setActiveSubTab('active-route')}
                          className="px-4 py-2 rounded-xl bg-emerald-100 text-[#006a3b] font-bold text-xs hover:bg-emerald-200 cursor-pointer flex items-center gap-1.5"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>View Active Route</span>
                        </button>
                      ) : assignment.status === 'rejected' ? (
                        <span className="px-4 py-2 rounded-xl bg-gray-100 text-gray-500 font-bold text-xs">
                          DECLINED
                        </span>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              acceptAssignment(assignment.id);
                              setActiveDriverRouteStep(0);
                              setActiveSubTab('active-route');
                            }}
                            className="px-4 py-2 rounded-xl bg-[#006a3b] text-white font-bold text-xs hover:bg-[#268451] cursor-pointer shadow-xs"
                          >
                            Accept & Start
                          </button>
                          <button
                            onClick={() => rejectAssignment(assignment.id)}
                            className="px-3 py-2 rounded-xl bg-gray-100 text-gray-600 font-bold text-xs hover:bg-gray-200 cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Active Map Route (Empty by default until order is accepted and started) */}
        {activeSubTab === 'active-route' && (
          <div className="space-y-6">
            {!activeAssignment ? (
              /* Empty Route State when no order is in progress */
              <div className="bg-white rounded-3xl p-10 border border-[#e5e2e1] shadow-xs text-center space-y-5">
                <div className="w-16 h-16 bg-emerald-50 text-[#006a3b] rounded-3xl flex items-center justify-center mx-auto border border-emerald-100 shadow-xs">
                  <Navigation className="w-8 h-8 text-[#006a3b]" />
                </div>

                <div className="max-w-md mx-auto space-y-2">
                  <h3 className="font-extrabold text-base text-[#1c1b1b]">No Active Delivery Route</h3>
                  <p className="text-xs text-[#6f7a70] leading-relaxed">
                    The active map route is currently clear. Route details and customer milestones will appear here as soon as an order is accepted and started from New Requests.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSubTab('assignments')}
                  className="px-6 py-3 rounded-2xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-2"
                >
                  <Clock className="w-4 h-4" />
                  <span>View New Requests ({pendingAssignments.length})</span>
                </button>
              </div>
            ) : (
              /* Active Route in Progress when order is accepted */
              <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={HOTLINKED_IMAGES.customerEleanorAvatar}
                      alt={activeAssignment.customerName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-[#006a3b]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-extrabold text-sm text-[#1c1b1b]">{activeAssignment.customerName}</h3>
                        <span className="text-[10px] font-black bg-emerald-100 text-[#006a3b] px-2 py-0.5 rounded-full">
                          {activeAssignment.id}
                        </span>
                      </div>
                      <p className="text-xs text-[#6f7a70]">
                        {orders.length > 0 ? orders[orders.length - 1].address : '123 Market St, Apt 4B, San Francisco, CA 94103'}
                      </p>
                      <a 
                        href={orders.length > 0 && orders[orders.length - 1].locationLink ? orders[orders.length - 1].locationLink : 'https://maps.google.com'} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[11px] font-bold text-[#006a3b] underline flex items-center gap-1 mt-1"
                      >
                        📍 Open Customer Location Link
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <a 
                      href="tel:+919876543210"
                      className="px-3 py-2 rounded-full bg-[#006a3b]/10 text-[#006a3b] hover:bg-[#006a3b]/20 cursor-pointer flex items-center gap-2 text-xs font-bold"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      +91 98765 43210
                    </a>
                    <button 
                      onClick={() => showToast('Opening customer dispatch chat...', 'info')}
                      className="p-2.5 rounded-full bg-[#006a3b]/10 text-[#006a3b] hover:bg-[#006a3b]/20 cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 5-Step Delivery Progress Bar */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-xs text-[#1c1b1b] uppercase tracking-wider">
                    Delivery Route Progress Step ({activeDriverRouteStep + 1}/5)
                  </h4>

                  <div className="space-y-2">
                    {timelineSteps.map((step, idx) => {
                      const isDone = idx <= activeDriverRouteStep;
                      const isCurrent = idx === activeDriverRouteStep;

                      return (
                        <div
                          key={step}
                          className={`flex items-center gap-3 p-2.5 rounded-xl text-xs font-bold transition-all ${
                            isCurrent
                              ? 'bg-[#006a3b] text-white shadow-sm'
                              : isDone
                              ? 'bg-emerald-50 text-[#006a3b]'
                              : 'bg-[#f6f3f2] text-[#6f7a70]'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                            isDone ? 'bg-white text-[#006a3b]' : 'bg-gray-300 text-gray-700'
                          }`}>
                            {isDone ? '✓' : idx + 1}
                          </div>

                          <span>{step}</span>

                          {isCurrent && (
                            <span className="ml-auto text-[10px] bg-[#fb7800] text-white px-2 py-0.5 rounded-full">
                              ACTIVE
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons for Location, Route & Travelling Start */}
                <div className="bg-[#f6f3f2] p-4 rounded-2xl border border-[#e5e2e1] space-y-3">
                  <span className="text-[11px] font-bold text-[#6f7a70] uppercase tracking-wider block">
                    Delivery Route Controls
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {/* Button 1: Location of Customer */}
                    <a
                      href={orders.length > 0 && orders[0].locationLink ? orders[0].locationLink : `https://maps.google.com/?q=${encodeURIComponent(orders.length > 0 ? orders[0].address : '123 Market St')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white hover:bg-emerald-50 border border-[#006a3b]/30 text-[#006a3b] font-extrabold text-xs transition-all shadow-xs cursor-pointer"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>Location of Customer</span>
                    </a>

                    {/* Button 2: Route Map */}
                    <button
                      onClick={() => {
                        showToast('Live navigation route active on map', 'info');
                      }}
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-white hover:bg-emerald-50 border border-[#006a3b]/30 text-[#006a3b] font-extrabold text-xs transition-all shadow-xs cursor-pointer"
                    >
                      <Map className="w-4 h-4" />
                      <span>View Delivery Route</span>
                    </button>

                    {/* Button 3: Travelling Start Button */}
                    <button
                      onClick={handleStartTravelling}
                      className="flex items-center justify-center gap-2 px-3 py-3 rounded-xl bg-[#006a3b] hover:bg-[#268451] active:scale-95 text-white font-extrabold text-xs transition-all shadow-md cursor-pointer col-span-1 sm:col-span-1"
                    >
                      <Navigation className="w-4 h-4 text-emerald-200" />
                      <span>Start Travelling</span>
                    </button>
                  </div>
                </div>

                {/* Advance Progress Button */}
                <button
                  onClick={handleAdvanceStep}
                  className="w-full py-4 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] text-white font-extrabold text-sm shadow-md cursor-pointer"
                >
                  {activeDriverRouteStep < timelineSteps.length - 1
                    ? `Advance to Step ${activeDriverRouteStep + 2}: ${timelineSteps[activeDriverRouteStep + 1]}`
                    : 'Mark Delivery Completed ✓'}
                </button>

              </div>
            )}
          </div>
        )}

        {/* Tab 4: Fruit Salad Subscriptions (Daily Drops & Delivery Checklist) */}
        {activeSubTab === 'salad-subscriptions' && (
          <div className="space-y-6">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#006a3b] to-[#268451] rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-white/20 px-2.5 py-1 rounded-full text-emerald-100">
                  Daily Fruit Salad Dispatch
                </span>
                <h3 className="text-xl font-black mt-1 flex items-center gap-2">
                  <span>🥗 Customer Salad Subscriptions</span>
                </h3>
                <p className="text-xs text-emerald-100 mt-1 max-w-xl">
                  Approx ~200g fruit bowls. Mark the checkbox when delivered to the customer for today ({todayStr}).
                </p>
              </div>

              <div className="bg-black/20 p-3 rounded-2xl border border-white/20 text-center sm:text-right shrink-0">
                <span className="text-[10px] text-emerald-100 uppercase font-bold block">Today's Progress</span>
                <span className="text-2xl font-black text-white">
                  {deliveredTodayCount} / {activeSubscriptions.length}
                </span>
                <span className="text-[10px] text-emerald-200 block">Bowls Delivered Today</span>
              </div>
            </div>

            {/* Subscriptions List */}
            {saladSubscriptions.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-[#e5e2e1] space-y-2">
                <Calendar className="w-10 h-10 text-gray-300 mx-auto" />
                <h4 className="font-bold text-sm text-[#1c1b1b]">No Fruit Salad Subscriptions Found</h4>
                <p className="text-xs text-[#6f7a70]">Customer subscription orders will appear here for daily fulfillment.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {saladSubscriptions.map((sub) => {
                  const isDeliveredToday =
                    sub.deliveryHistory?.some((h) => h.date === todayStr && h.isDelivered) || sub.isDeliveredToday;
                  const isFruitsOnly = sub.variety === 'fruits_only';

                  return (
                    <div
                      key={sub.id}
                      className={`bg-white rounded-3xl p-5 sm:p-6 border transition-all space-y-4 shadow-xs ${
                        isDeliveredToday ? 'border-[#006a3b] bg-emerald-50/20' : 'border-[#e5e2e1]'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#f6f3f2] pb-4">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-extrabold text-sm text-[#1c1b1b]">{sub.customerName}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#f6f3f2] text-[#6f7a70] border border-[#e5e2e1]">
                              ID: {sub.id}
                            </span>
                            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#006a3b]">
                              {sub.plan === 'weekly' ? '7-Day Weekly Plan' : '30-Day Monthly Plan'}
                            </span>
                          </div>

                          {/* Variety & Weight Badge */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className={`text-xs font-extrabold px-3 py-1 rounded-xl flex items-center gap-1.5 ${
                              isFruitsOnly 
                                ? 'bg-emerald-50 text-[#006a3b] border border-emerald-200' 
                                : 'bg-amber-50 text-amber-900 border border-amber-200'
                            }`}>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>{sub.varietyLabel} (~{sub.weightGrams || 200}g)</span>
                            </span>

                            <span className="text-xs font-bold text-[#6f7a70]">
                              ₹{sub.pricePerDay}/day • Total: ₹{sub.totalAmount}
                            </span>
                          </div>
                        </div>

                        {/* Interactive Checkbox for Driver */}
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => toggleSaladDeliveryForToday(sub.id, !isDeliveredToday, partnerName)}
                            className={`px-4 py-2.5 rounded-2xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
                              isDeliveredToday
                                ? 'bg-[#006a3b] text-white hover:bg-[#268451]'
                                : 'bg-[#fb7800] text-white hover:bg-[#e06b00]'
                            }`}
                          >
                            {isDeliveredToday ? (
                              <>
                                <CheckSquare className="w-4 h-4" />
                                <span>Delivered Today ✓</span>
                              </>
                            ) : (
                              <>
                                <Square className="w-4 h-4" />
                                <span>Click to Mark Delivered Today</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Delivery Stats & Progress */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#fcf9f8] p-3.5 rounded-2xl border border-[#e5e2e1] text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Total Plan Days</span>
                          <span className="font-extrabold text-sm text-[#1c1b1b]">{sub.totalDays} Days</span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Delivered Days</span>
                          <span className="font-extrabold text-sm text-[#006a3b]">{sub.deliveredDays} Days</span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Remaining Days</span>
                          <span className={`font-extrabold text-sm ${sub.remainingDays <= 2 ? 'text-rose-600' : 'text-[#fb7800]'}`}>
                            {sub.remainingDays} Days Left
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Status</span>
                          <span className={`inline-block font-black text-[10px] px-2 py-0.5 rounded-md uppercase ${
                            sub.status === 'completed' ? 'bg-gray-200 text-gray-700' : 'bg-emerald-100 text-[#006a3b]'
                          }`}>
                            {sub.status}
                          </span>
                        </div>
                      </div>

                      {/* Address & GPS Map Links */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs bg-white p-3 rounded-2xl border border-[#e5e2e1]">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Delivery Address:</span>
                          <p className="font-bold text-[#1c1b1b] flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#006a3b] shrink-0" />
                            <span>{sub.customerAddress}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                          <a
                            href={`tel:${sub.customerPhone}`}
                            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#006a3b] font-bold flex items-center gap-1.5 text-xs transition-colors"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                            <span>{sub.customerPhone}</span>
                          </a>

                          <a
                            href={sub.customerLocationLink || `https://maps.google.com/?q=${encodeURIComponent(sub.customerAddress)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-bold flex items-center gap-1.5 text-xs shadow-xs transition-colors"
                          >
                            <Navigation className="w-3.5 h-3.5" />
                            <span>Navigate Map</span>
                          </a>
                        </div>
                      </div>

                      {/* Delivered Dates List */}
                      {sub.deliveryHistory && sub.deliveryHistory.length > 0 && (
                        <div className="pt-1">
                          <span className="text-[11px] font-bold text-[#6f7a70] block mb-1.5">
                            Delivered Dates Log ({sub.deliveryHistory.length}):
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {sub.deliveryHistory.map((log) => (
                              <span
                                key={log.date}
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                  log.date === todayStr
                                    ? 'bg-[#006a3b] text-white border-[#006a3b]'
                                    : 'bg-[#f6f3f2] text-[#3f4941] border-[#e5e2e1]'
                                }`}
                              >
                                {log.date} {log.date === todayStr ? '(Today ✓)' : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Self-Service Driver Profile Photo Modal */}
      {isEditingAvatar && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => !isSavingAvatar && setIsEditingAvatar(false)}
        >
          <div
            className="bg-white rounded-3xl border border-[#e5e2e1] shadow-2xl max-w-sm w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-sm text-[#1c1b1b]">Update Profile Photo</h3>
                <p className="text-[11px] text-[#6f7a70]">Saved directly to your partner account</p>
              </div>
              <button
                type="button"
                disabled={isSavingAvatar}
                onClick={() => setIsEditingAvatar(false)}
                className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#6f7a70] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-4">
              {avatarDraft && !avatarDraftError ? (
                <img
                  src={avatarDraft}
                  alt={partnerName}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarDraftError(true)}
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#006a3b]/30 shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-[#006a3b]/10 text-[#006a3b] border-2 border-[#006a3b]/20 font-black text-lg tracking-tight flex items-center justify-center shrink-0">
                  FG
                </div>
              )}

              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f6f3f2] hover:bg-emerald-50 text-[#006a3b] font-bold text-xs cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const dataUrl = await compressAvatarToDataUrl(file);
                          setAvatarDraft(dataUrl);
                          setAvatarDraftError(false);
                        } catch {
                          showToast('Could not read the selected image file.', 'warning');
                        }
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {avatarDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarDraft('');
                        setAvatarDraftError(false);
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#e5e2e1] hover:bg-[#f6f3f2] text-[#3f4941] font-bold text-xs cursor-pointer transition-colors"
                    >
                      Use FG
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[#6f7a70]">Choose any JPG or PNG from your device.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#f0eceb]">
              <button
                type="button"
                disabled={isSavingAvatar}
                onClick={() => setIsEditingAvatar(false)}
                className="px-4 py-2 rounded-xl border border-[#e5e2e1] text-xs font-bold text-[#3f4941] hover:bg-[#f6f3f2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSavingAvatar}
                onClick={async () => {
                  setIsSavingAvatar(true);
                  try {
                    const ok = await updateProfileDetails({ avatarUrl: avatarDraft.trim() });
                    if (ok) {
                      setAvatarLoadError(false);
                      setIsEditingAvatar(false);
                      showToast('Partner profile photo updated!', 'success');
                    }
                  } finally {
                    setIsSavingAvatar(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#006a3b] hover:bg-[#005530] disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {isSavingAvatar && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSavingAvatar ? 'Saving...' : 'Save Photo'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

