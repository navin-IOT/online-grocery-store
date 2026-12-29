import React from 'react';
import { useApp } from '../context/AppContext';
import { Store, ShoppingBag, User } from 'lucide-react';

export const BottomNavBar: React.FC = () => {
  const { currentView, setCurrentView, cartCount, t } = useApp();

  // Hide bottom bar completely when on login, register, splash, admin, or driver views
  if (['login', 'register', 'splash'].includes(currentView) || currentView.startsWith('admin') || currentView.startsWith('driver')) {
    return null;
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e5e2e1] md:hidden px-2 py-2 shadow-lg">
      <div className="flex items-center justify-around max-w-md mx-auto">
        
        {/* Home */}
        <button
          onClick={() => setCurrentView('home')}
          className={`flex-1 min-w-0 px-1 flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
            currentView === 'home' ? 'text-[#006a3b]' : 'text-[#6f7a70]'
          }`}
        >
          <Store className="w-5 h-5 shrink-0" />
          <span className="text-[11px] font-bold whitespace-nowrap leading-tight truncate">{t('nav.home')}</span>
        </button>

        {/* Cart */}
        <button
          onClick={() => setCurrentView('cart')}
          className={`flex-1 min-w-0 px-1 relative flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
            ['cart', 'checkout'].includes(currentView) ? 'text-[#006a3b]' : 'text-[#6f7a70]'
          }`}
        >
          <div className="relative shrink-0">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 bg-[#fb7800] text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[11px] font-bold whitespace-nowrap leading-tight truncate">{t('nav.cart')}</span>
        </button>

        {/* Profile / Account */}
        <button
          onClick={() => setCurrentView('profile')}
          className={`flex-1 min-w-0 px-1 flex flex-col items-center gap-0.5 cursor-pointer transition-colors ${
            currentView === 'profile' || currentView === 'login' ? 'text-[#006a3b]' : 'text-[#6f7a70]'
          }`}
        >
          <User className="w-5 h-5 shrink-0" />
          <span className="text-[11px] font-bold whitespace-nowrap leading-tight truncate">{t('nav.profile')}</span>
        </button>

      </div>
    </nav>
  );
};
