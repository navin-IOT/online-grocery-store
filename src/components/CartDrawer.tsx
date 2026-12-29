import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Truck,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getLocalizedProduct } from '../data/translations';

export const CartDrawer: React.FC = () => {
  const {
    isCartDrawerOpen,
    closeCartDrawer,
    cart,
    updateQuantity,
    removeFromCart,
    addToCart,
    cartSubtotal,
    cartCount,
    setCurrentView,
    products,
    storeConfig,
    language,
    t,
  } = useApp();

  const freeThreshold = storeConfig.schedules.freeDeliveryThreshold || 300;
  const standardFee = storeConfig.schedules.standardDeliveryFee || 40;
  const deliveryFee = cartSubtotal >= freeThreshold ? 0 : cartSubtotal > 0 ? standardFee : 0;
  const grandTotal = cartSubtotal > 0 ? cartSubtotal + deliveryFee : 0;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100));

  const cartIds = new Set(cart.map((c) => c.product.id));
  const quickSuggestions = products
    .filter((p) => !p.isInactive && !cartIds.has(p.id))
    .slice(0, 3);

  const handleGoToCheckout = () => {
    closeCartDrawer();
    setCurrentView('checkout');
  };

  const handleViewFullCart = () => {
    closeCartDrawer();
    setCurrentView('cart');
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Quick Shopping Cart">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCartDrawer}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          {/* Slide-over Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#faf9f6] h-full shadow-2xl border-l border-[#e6e3dd] flex flex-col"
          >
            {/* Header */}
            <div className="bg-white px-5 py-4 border-b border-[#e6e3dd] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#006a3b]/10 text-[#006a3b] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1c1b1b] leading-tight">
                    {t('cart.title')}
                  </h2>
                  <span className="text-[11px] font-semibold text-[#6f7a70] tabular-nums">
                    {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for dispatch
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeCartDrawer}
                aria-label="Close cart drawer"
                className="w-9 h-9 rounded-xl bg-[#f4f2ee] hover:bg-[#e9e6e0] text-[#1c1b1b] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Free Delivery Progress Bar */}
            <div className="bg-white px-5 py-3 border-b border-[#e6e3dd] space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                {remainingForFree === 0 && cartSubtotal > 0 ? (
                  <span className="text-[#006a3b] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Free 1-Hour Hub Express Delivery unlocked</span>
                  </span>
                ) : (
                  <span className="text-[#3f4941] inline-flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-[#fb7800] shrink-0" />
                    <span>
                      Add <strong className="text-[#006a3b] tabular-nums">₹{remainingForFree}</strong> for free express delivery
                    </span>
                  </span>
                )}
                <span className="text-[11px] text-[#6f7a70] tabular-nums">{progressPct}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#ece9e3] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#006a3b] to-[#fb7800] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
              {cart.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#e6e3dd] p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#006a3b]/10 text-[#006a3b] mx-auto flex items-center justify-center">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <h3 className="font-extrabold text-sm text-[#1c1b1b]">{t('cart.empty')}</h3>
                  <p className="text-xs text-[#6f7a70] leading-relaxed">{t('cart.empty_desc')}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map(({ product, quantity }) => {
                    const locProd = getLocalizedProduct(product, language);
                    return (
                      <div
                        key={product.id}
                        className="bg-white rounded-2xl border border-[#e6e3dd] p-3 flex gap-3 items-center"
                      >
                        <img
                          src={locProd.image}
                          alt={locProd.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover bg-[#f4f2ee] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs text-[#1c1b1b] truncate">
                                {locProd.name}
                              </h4>
                              <span className="text-[11px] text-[#6f7a70] tabular-nums">
                                ₹{locProd.price} / {locProd.unit}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`Remove ${locProd.name}`}
                              className="p-1 text-[#6f7a70] hover:text-rose-600 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center gap-1.5 bg-[#f4f2ee] p-0.5 rounded-lg border border-[#e6e3dd]">
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, quantity - 1)}
                                aria-label="Decrease quantity"
                                className="w-6 h-6 rounded-md bg-white text-[#1c1b1b] flex items-center justify-center hover:bg-[#e9e6e0] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-5 text-center text-xs font-extrabold text-[#1c1b1b] tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(product.id, quantity + 1)}
                                aria-label="Increase quantity"
                                className="w-6 h-6 rounded-md bg-[#006a3b] text-white flex items-center justify-center hover:bg-[#005530] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="text-sm font-black text-[#006a3b] tabular-nums">
                              ₹{locProd.price * quantity}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Quick Orchard Pairings */}
              {quickSuggestions.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#e6e3dd]">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#6f7a70] block">
                    Fresh Morning Additions
                  </span>
                  <div className="space-y-2">
                    {quickSuggestions.map((prod) => {
                      const locProd = getLocalizedProduct(prod, language);
                      return (
                        <div
                          key={`sug-${prod.id}`}
                          className="bg-white rounded-xl border border-[#e6e3dd] p-2.5 flex items-center justify-between gap-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={locProd.image}
                              alt={locProd.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#f4f2ee]"
                            />
                            <div className="min-w-0">
                              <h5 className="text-xs font-bold text-[#1c1b1b] truncate">
                                {locProd.name}
                              </h5>
                              <span className="text-[11px] text-[#006a3b] font-bold tabular-nums">
                                ₹{locProd.price} · {locProd.unit}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(prod, 1)}
                            className="px-3 py-1.5 rounded-lg bg-[#006a3b]/10 hover:bg-[#006a3b] text-[#006a3b] hover:text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            + Add
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Totals & Actions */}
            {cart.length > 0 && (
              <div className="bg-white border-t border-[#e6e3dd] p-5 space-y-3">
                <div className="space-y-1.5 text-xs text-[#3f4941]">
                  <div className="flex justify-between">
                    <span>{t('cart.subtotal')}</span>
                    <span className="font-bold text-[#1c1b1b] tabular-nums">₹{cartSubtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('cart.delivery_fee')}</span>
                    <span className="font-bold text-[#006a3b] tabular-nums">
                      {deliveryFee === 0 ? t('cart.free_delivery') : `₹${deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-2 border-t border-[#f0eceb]">
                    <span className="text-sm font-extrabold text-[#1c1b1b]">{t('cart.total')}</span>
                    <span className="text-xl font-black text-[#006a3b] tabular-nums">₹{grandTotal}</span>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  <button
                    type="button"
                    onClick={handleViewFullCart}
                    className="col-span-2 py-3 px-3 rounded-xl border border-[#e6e3dd] hover:bg-[#f4f2ee] text-xs font-bold text-[#1c1b1b] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Full Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleGoToCheckout}
                    className="col-span-3 py-3 px-4 rounded-xl bg-[#fb7800] hover:bg-[#e56d00] text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-[10px] text-center text-[#6f7a70] font-medium flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#006a3b]" />
                  <span>Zero Carbide Guarantee · Cash or UPI on Arrival</span>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
