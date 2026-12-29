import React from 'react';
import { useApp } from '../context/AppContext';
import { AppLogo } from './common/AppLogo';
import { MapPin, Clock, Globe, ShieldCheck, Truck, Store } from 'lucide-react';

export const Footer: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    profile,
    currentLocation,
    storeConfig,
    language,
    setLanguage,
    products,
    navigateToProduct,
    setSelectedCategory,
    showToast,
  } = useApp();

  const canAccessAdmin = profile?.role === 'admin';
  const canAccessDriver = profile?.role === 'driver' || profile?.role === 'admin';

  // Only show storefront footer on customer-facing views
  if (
    ['splash', 'login', 'register'].includes(currentView) ||
    currentView.startsWith('admin') ||
    currentView.startsWith('driver')
  ) {
    return null;
  }

  const saladProduct = products.find((p) => p.id === 'prod-special-fruit-salad');

  return (
    <footer className="bg-white border-t border-[#e6e3dd] pb-20 md:pb-8 mt-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <AppLogo size="md" showText />
            <p className="text-xs sm:text-sm text-[#3f4941] leading-relaxed max-w-sm">
              Orchard-fresh fruits, organic greens, and morning 200g fruit salad bowls delivered within{' '}
              {storeConfig.schedules.maxRadiusLabel} of your local hub.
            </p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6f7a70]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#006a3b]" />
                <span>{currentLocation}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#fb7800]" />
                <span>{storeConfig.schedules.storeHours}</span>
              </span>
            </div>
          </div>

          {/* Storefront Links */}
          <div className="md:col-span-3 space-y-2.5">
            <h4 className="text-xs font-extrabold text-[#1c1b1b] uppercase tracking-wider">
              Storefront
            </h4>
            <ul className="space-y-2 text-xs font-medium text-[#3f4941]">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setCurrentView('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#006a3b] hover:underline cursor-pointer"
                >
                  Fresh Orchard Catalog
                </button>
              </li>
              {saladProduct && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigateToProduct(saladProduct)}
                    className="hover:text-[#006a3b] hover:underline cursor-pointer"
                  >
                    200g Daily Salad Plans
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('cart')}
                  className="hover:text-[#006a3b] hover:underline cursor-pointer"
                >
                  Shopping Cart &amp; Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCurrentView('profile')}
                  className="hover:text-[#006a3b] hover:underline cursor-pointer"
                >
                  Orders &amp; Address Book
                </button>
              </li>
            </ul>
          </div>

          {/* Portals (role-gated) & Language */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-extrabold text-[#1c1b1b] uppercase tracking-wider">
              {canAccessAdmin || canAccessDriver ? 'Portals & Preferences' : 'Preferences'}
            </h4>
            {(canAccessAdmin || canAccessDriver) && (
              <div className="flex flex-wrap gap-2">
                {canAccessDriver && (
                  <button
                    type="button"
                    onClick={() => setCurrentView('driver-dashboard')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e6e3dd] hover:border-[#006a3b] text-xs font-semibold text-[#1c1b1b] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Truck className="w-3.5 h-3.5 text-[#006a3b]" />
                    <span>Partner Portal</span>
                  </button>
                )}
                {canAccessAdmin && (
                  <button
                    type="button"
                    onClick={() => setCurrentView('admin-dashboard')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#e6e3dd] hover:border-[#006a3b] text-xs font-semibold text-[#1c1b1b] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#006a3b]" />
                    <span>Admin Console</span>
                  </button>
                )}
              </div>
            )}

            <div className="pt-1 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6f7a70]">
                <Globe className="w-3.5 h-3.5 text-[#006a3b]" />
                <span>Language:</span>
              </span>
              <div className="inline-flex rounded-lg bg-[#f4f2ee] p-0.5 border border-[#e6e3dd]">
                <button
                  type="button"
                  onClick={() => {
                    setLanguage('en');
                    showToast('Language set to English', 'info');
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    language === 'en' ? 'bg-white text-[#006a3b] shadow-2xs' : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguage('ta');
                    showToast('மொழி தமிழுக்கு மாற்றப்பட்டது', 'info');
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                    language === 'ta' ? 'bg-white text-[#006a3b] shadow-2xs' : 'text-[#6f7a70] hover:text-[#1c1b1b]'
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Line */}
        <div className="pt-5 border-t border-[#f0eceb] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#6f7a70]">
          <span className="inline-flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-[#006a3b]" />
            <span>© {new Date().getFullYear()} {storeConfig.brand.name}. Fresh Farm-to-Doorstep Market.</span>
          </span>
          <span>
            Free Express Delivery on orders ₹{storeConfig.schedules.freeDeliveryThreshold}+ · Zero Carbide Promise
          </span>
        </div>
      </div>
    </footer>
  );
};
