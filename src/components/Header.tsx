import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShoppingBag, 
  MapPin, 
  Search, 
  User, 
  ShieldCheck, 
  Truck, 
  ChevronDown, 
  Store,
  X
} from 'lucide-react';
import { AppLogo } from './common/AppLogo';
import { AppView } from '../types';

export const Header: React.FC = () => {
  const { 
    currentView, 
    setCurrentView, 
    profile,
    userName,
    userAvatar,
    cartCount, 
    openCartDrawer,
    searchQuery, 
    setSearchQuery,
    currentLocation,
    setCurrentLocation,
    hubs,
    t,
    showToast,
    storeConfig
  } = useApp();

  const [isPortalDropdownOpen, setIsPortalDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [userAvatar]);

  const portalDropdownRef = useRef<HTMLDivElement>(null);
  const locationDropdownRef = useRef<HTMLDivElement>(null);

  const isCustomerView = ['home', 'product-detail', 'cart', 'checkout', 'order-success', 'profile', 'login', 'register'].includes(currentView);
  const isCustomerStoreView = ['home', 'product-detail', 'cart', 'checkout', 'order-success', 'profile'].includes(currentView);
  const canAccessAdmin = profile?.role === 'admin';
  const canAccessDriver = profile?.role === 'driver' || profile?.role === 'admin';
  const isAdminView = currentView.startsWith('admin') && canAccessAdmin;
  const isDriverView = currentView.startsWith('driver') && canAccessDriver;

  // Click-outside handler to close popups when user clicks anywhere else on the page
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (portalDropdownRef.current && !portalDropdownRef.current.contains(target)) {
        setIsPortalDropdownOpen(false);
      }
      if (locationDropdownRef.current && !locationDropdownRef.current.contains(target)) {
        setIsLocationDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handlePortalSwitch = (view: AppView, portalName: string) => {
    if (view.startsWith('admin') && !canAccessAdmin) {
      setCurrentView('home');
      setIsPortalDropdownOpen(false);
      return;
    }
    if (view.startsWith('driver') && !canAccessDriver) {
      setCurrentView('home');
      setIsPortalDropdownOpen(false);
      return;
    }
    setCurrentView(view);
    showToast(`Switched to ${portalName}`, 'info');
    setIsPortalDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#e5e2e1] shadow-xs">
      {/* Full-screen click-outside backdrop overlay when any popup is open */}
      {(isPortalDropdownOpen || isLocationDropdownOpen) && (
        <div
          className="fixed inset-0 z-30 bg-transparent cursor-default"
          onClick={() => {
            setIsPortalDropdownOpen(false);
            setIsLocationDropdownOpen(false);
          }}
        />
      )}

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Line 1: Header Top Row (Logo & Brand, Portal & User Actions) */}
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
          
          {/* Logo & Brand */}
          <button 
            onClick={() => setCurrentView('home')}
            className="flex items-center gap-2 sm:gap-2.5 group text-left cursor-pointer shrink-0 min-w-0"
          >
            <AppLogo size="md" className="group-hover:scale-105 transition-transform shrink-0" />
            <div className="min-w-0">
              <span className="font-extrabold text-base sm:text-lg text-[#006a3b] tracking-tight block leading-tight whitespace-nowrap">
                {storeConfig.brand.name}
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider text-[#3f4941] uppercase block whitespace-nowrap truncate max-w-[130px] sm:max-w-none">
                {storeConfig.brand.tagline}
              </span>
            </div>
          </button>

          {/* Header Action Controls & Portal Selector */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">

            {/* Portal Navigation Dropdown */}
            <div ref={portalDropdownRef} className="relative z-40">
              <button
                onClick={() => {
                  setIsPortalDropdownOpen(!isPortalDropdownOpen);
                  setIsLocationDropdownOpen(false);
                }}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#006a3b]/10 text-[#006a3b] hover:bg-[#006a3b]/20 font-bold text-xs transition-colors cursor-pointer shrink-0"
              >
                {isAdminView ? (
                  <>
                    <ShieldCheck className="w-4 h-4 text-[#006a3b]" />
                    <span className="hidden sm:inline">Admin Portal</span>
                  </>
                ) : isDriverView ? (
                  <>
                    <Truck className="w-4 h-4 text-[#006a3b]" />
                    <span className="hidden sm:inline">Driver Portal</span>
                  </>
                ) : (
                  <>
                    <Store className="w-4 h-4 text-[#006a3b]" />
                    <span className="hidden sm:inline">Customer Store</span>
                  </>
                )}
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {isPortalDropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-[#e5e2e1] py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1 text-[10px] font-bold text-[#6f7a70] uppercase tracking-wider">
                    Switch App Experience
                  </div>

                  <div className="px-1 py-1">
                    <button
                      onClick={() => handlePortalSwitch('home', 'Customer Store')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        isCustomerView && currentView !== 'cart' && currentView !== 'profile' ? 'bg-[#006a3b]/10 text-[#006a3b]' : 'hover:bg-[#f6f3f2] text-[#1c1b1b]'
                      }`}
                    >
                      <Store className="w-4 h-4 text-[#006a3b]" />
                      <span>Customer Storefront</span>
                    </button>
                    <button
                      onClick={() => handlePortalSwitch('cart', 'My Cart')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        currentView === 'cart' ? 'bg-[#006a3b]/10 text-[#006a3b]' : 'hover:bg-[#f6f3f2] text-[#1c1b1b]'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4 text-[#fb7800]" />
                      <span>Cart & Checkout ({cartCount})</span>
                    </button>
                    <button
                      onClick={() => handlePortalSwitch('profile', 'My Profile')}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                        currentView === 'profile' ? 'bg-[#006a3b]/10 text-[#006a3b]' : 'hover:bg-[#f6f3f2] text-[#1c1b1b]'
                      }`}
                    >
                      <User className="w-4 h-4 text-[#006a3b]" />
                      <span>My Profile</span>
                    </button>

                    {(canAccessAdmin || canAccessDriver) && (
                      <div className="border-t border-[#e5e2e1] my-1 pt-1">
                        {canAccessAdmin && (
                          <button
                            onClick={() => handlePortalSwitch('admin-dashboard', 'Admin Portal')}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                              isAdminView ? 'bg-[#006a3b]/10 text-[#006a3b]' : 'hover:bg-[#f6f3f2] text-[#1c1b1b]'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4 text-[#006a3b]" />
                            <span>Admin Portal</span>
                          </button>
                        )}
                        {canAccessDriver && (
                          <button
                            onClick={() => handlePortalSwitch('driver-dashboard', 'Driver Portal')}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                              isDriverView ? 'bg-[#006a3b]/10 text-[#006a3b]' : 'hover:bg-[#f6f3f2] text-[#1c1b1b]'
                            }`}
                          >
                            <Truck className="w-4 h-4 text-[#006a3b]" />
                            <span>Delivery Partner Portal</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Cart Button (Customer Store View) */}
            {isCustomerStoreView && (
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label={`Open shopping cart (${cartCount} items)`}
                className="flex relative items-center justify-center p-2 rounded-full bg-[#006a3b] text-white hover:bg-[#005530] transition-colors cursor-pointer shadow-xs shrink-0"
                title="Open Quick Cart"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-[#fb7800] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white tabular-nums">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Profile Avatar Button */}
            <button
              type="button"
              onClick={() =>
                setCurrentView(
                  isAdminView && canAccessAdmin
                    ? 'admin-dashboard'
                    : isDriverView && canAccessDriver
                    ? 'driver-dashboard'
                    : 'profile'
                )
              }
              className="p-0.5 rounded-full border-2 border-[#006a3b]/20 hover:border-[#006a3b] transition-all cursor-pointer shrink-0"
              title={userName || 'Profile'}
            >
              {userAvatar && !avatarLoadError ? (
                <img
                  src={userAvatar}
                  alt={userName || 'Member'}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarLoadError(true)}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
                />
              ) : (
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#006a3b]/10 text-[#006a3b] font-extrabold flex items-center justify-center text-xs tracking-tight">
                  FG
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Line 2: Search Bar & Location Hub Selector */}
        {isCustomerStoreView && (
          <div className="pb-3 pt-0.5 flex items-center justify-between gap-2.5 w-full">
            {/* Search Input Box */}
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
              <input
                type="text"
                placeholder={t('nav.search_placeholder')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentView !== 'home' && e.target.value.trim().length > 0) {
                    setCurrentView('home');
                  }
                }}
                className="w-full pl-8 sm:pl-9 pr-8 py-2 text-xs sm:text-sm bg-[#f4f2ee] focus:bg-white border border-[#e6e3dd] focus:border-[#006a3b] rounded-full outline-hidden transition-all text-[#1c1b1b] placeholder:text-[#6f7a70] shadow-2xs truncate"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-[#6f7a70] hover:text-[#1c1b1b] hover:bg-[#e6e3dd] transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Location Selector Pill */}
            <div ref={locationDropdownRef} className="relative z-40 shrink-0 max-w-[45%] sm:max-w-[220px]">
              <button
                onClick={() => {
                  setIsLocationDropdownOpen(!isLocationDropdownOpen);
                  setIsPortalDropdownOpen(false);
                }}
                className="w-full flex items-center justify-between gap-1.5 px-3 py-2 rounded-full bg-[#f6f3f2] hover:bg-[#eae7e7] border border-[#e5e2e1] text-xs font-semibold text-[#1c1b1b] transition-colors cursor-pointer shadow-2xs"
              >
                <div className="flex items-center gap-1.5 min-w-0 truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#006a3b] shrink-0" />
                  <span className="truncate">{currentLocation}</span>
                </div>
                <ChevronDown className="w-3 h-3 text-[#6f7a70] shrink-0" />
              </button>

              {isLocationDropdownOpen && (
                <div className="absolute top-full right-0 mt-1 w-56 bg-white rounded-xl shadow-xl border border-[#e5e2e1] py-1.5 z-50">
                  <div className="px-3 py-1 text-[11px] font-bold text-[#6f7a70] uppercase">
                    {t('nav.hub')}
                  </div>
                  {hubs.map((hubName) => (
                    <button
                      key={hubName}
                      onClick={() => {
                        setCurrentLocation(hubName);
                        setIsLocationDropdownOpen(false);
                        showToast(`Delivery Hub changed to ${hubName}`);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-[#f6f3f2] flex items-center justify-between cursor-pointer ${
                        currentLocation === hubName ? 'text-[#006a3b] font-bold bg-[#006a3b]/5' : 'text-[#1c1b1b]'
                      }`}
                    >
                      <span>{hubName}</span>
                      {currentLocation === hubName && <span className="w-2 h-2 rounded-full bg-[#006a3b]"></span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
