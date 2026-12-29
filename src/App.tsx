import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BottomNavBar } from './components/BottomNavBar';
import { ToastContainer } from './components/ToastContainer';
import { AddAddressModal } from './components/AddAddressModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { SplashScreen } from './components/SplashScreen';
import { HomeScreen } from './components/views/HomeScreen';
import { ProductDetailScreen } from './components/views/ProductDetailScreen';
import { CartScreen } from './components/views/CartScreen';
import { CheckoutScreen } from './components/views/CheckoutScreen';
import { OrderSuccessScreen } from './components/views/OrderSuccessScreen';
import { ProfileScreen } from './components/views/ProfileScreen';
import { AuthScreens } from './components/views/AuthScreens';
import { AdminPortal } from './components/views/AdminPortal';
import { DeliveryPartnerPortal } from './components/views/DeliveryPartnerPortal';

import { ErrorBoundary } from './components/common/ErrorBoundary';

const AppContent: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    profile,
    authLoading,
    isSupabaseConfigured,
    supabaseConfigError,
    dataError,
    retrySync,
  } = useApp();

  const canAccessAdmin = profile?.role === 'admin';
  const canAccessDriver = profile?.role === 'driver' || profile?.role === 'admin';
  const isBlockedAdminView = currentView.startsWith('admin') && !canAccessAdmin;
  const isBlockedDriverView = currentView.startsWith('driver') && !canAccessDriver;

  useEffect(() => {
    if (authLoading) return;
    if (isBlockedAdminView || isBlockedDriverView) {
      setCurrentView('home');
    }
  }, [authLoading, isBlockedAdminView, isBlockedDriverView, setCurrentView]);

  // If splash view, render splash screen exclusively
  if (currentView === 'splash') {
    return <SplashScreen />;
  }

  return (
    <div className="min-h-[100dvh] bg-[#faf9f6] font-sans antialiased flex flex-col selection:bg-[#006a3b] selection:text-white">
      {/* Sticky Top Header with Portal Switcher */}
      <Header />

      {/* Supabase Configuration / Data Sync Error Banner */}
      {(!isSupabaseConfigured || dataError) && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold">
              {!isSupabaseConfigured ? supabaseConfigError : `Supabase sync error: ${dataError}`}
            </span>
            {isSupabaseConfigured && dataError && (
              <button
                type="button"
                onClick={() => void retrySync()}
                className="px-3 py-1 rounded-lg bg-white border border-amber-300 font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                Retry Sync
              </button>
            )}
          </div>
        </div>
      )}

      {/* View Router */}
      <main className="flex-1">
        {currentView === 'home' && <HomeScreen />}
        {currentView === 'product-detail' && <ProductDetailScreen />}
        {currentView === 'cart' && <CartScreen />}
        {currentView === 'checkout' && <CheckoutScreen />}
        {currentView === 'order-success' && <OrderSuccessScreen />}
        {currentView === 'profile' && <ProfileScreen />}
        {(currentView === 'login' || currentView === 'register') && <AuthScreens />}
        {currentView.startsWith('admin') && !authLoading && canAccessAdmin && <AdminPortal />}
        {currentView.startsWith('driver') && !authLoading && canAccessDriver && <DeliveryPartnerPortal />}
      </main>

      {/* Clean Editorial Storefront Footer */}
      <Footer />

      {/* Sticky Bottom Navigation on Mobile (Customer Views) */}
      <BottomNavBar />

      {/* Slide-Over Quick Cart Drawer */}
      <CartDrawer />

      {/* Toast Notifications Overlay */}
      <ToastContainer />

      {/* Global Add Address Modal */}
      <AddAddressModal />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
