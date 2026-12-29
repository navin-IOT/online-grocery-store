import React from 'react';
import { useApp } from '../../context/AppContext';
import { getLocalizedProduct } from '../../data/translations';
import {
  ArrowLeft,
  Trash2,
  ShoppingBag,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Plus,
  Minus,
} from 'lucide-react';
import { motion } from 'motion/react';

export const CartScreen: React.FC = () => {
  const {
    cart,
    updateQuantity,
    removeFromCart,
    addToCart,
    clearCart,
    cartSubtotal,
    setCurrentView,
    currentLocation,
    products,
    t,
    language,
    storeConfig,
  } = useApp();

  const freeThreshold = storeConfig.schedules.freeDeliveryThreshold || 300;
  const standardFee = storeConfig.schedules.standardDeliveryFee || 40;
  const deliveryFee = cartSubtotal >= freeThreshold ? 0 : cartSubtotal > 0 ? standardFee : 0;
  const grandTotal = cartSubtotal > 0 ? cartSubtotal + deliveryFee : 0;
  const remainingForFree = Math.max(0, freeThreshold - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / freeThreshold) * 100));

  const cartIds = new Set(cart.map((c) => c.product.id));
  const recommendations = products
    .filter((p) => !p.isInactive && !cartIds.has(p.id))
    .slice(0, 3);

  return (
    <div className="min-h-[100dvh] bg-[#faf9f6] pb-28 md:pb-16">
      {/* Top Header */}
      <div className="bg-white border-b border-[#e6e3dd] sticky top-16 z-30 px-4 py-3 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f4f2ee] hover:bg-[#e9e6e0] text-xs font-bold text-[#1c1b1b] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#006a3b]" />
            <span>{t('cart.shop_now')}</span>
          </button>

          <h2 className="text-sm font-extrabold text-[#1c1b1b] flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#006a3b]" />
            <span>
              {t('cart.title')} ({cart.length} {t('cart.items')})
            </span>
          </h2>

          {cart.length > 0 ? (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-bold text-rose-600 hover:underline cursor-pointer hidden sm:block"
            >
              {t('cart.clear')}
            </button>
          ) : (
            <div className="text-xs font-bold text-[#006a3b] hidden sm:block">
              100% Quality Guaranteed
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {/* Delivery Address Banner */}
        <div className="bg-white rounded-2xl p-4 border border-[#e6e3dd] flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-xl bg-[#006a3b]/10 text-[#006a3b] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">Delivering To</span>
              <h4 className="font-bold text-xs text-[#1c1b1b] break-words leading-tight">
                {currentLocation} · {storeConfig.schedules.expressEtaLabel} ({storeConfig.schedules.storeHours})
              </h4>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCurrentView('checkout')}
            className="text-xs font-bold text-[#006a3b] hover:underline cursor-pointer shrink-0 whitespace-nowrap"
          >
            Change
          </button>
        </div>

        {/* Free Delivery Progress Banner */}
        {cart.length > 0 && (
          <div className="bg-white rounded-2xl p-4 border border-[#e6e3dd] space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs font-bold">
              {remainingForFree === 0 ? (
                <span className="text-[#006a3b] inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Unlocked Free 1-Hour Hub Express Delivery (₹{freeThreshold}+)</span>
                </span>
              ) : (
                <span className="text-[#3f4941] inline-flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#fb7800] shrink-0" />
                  <span>
                    Add <strong className="text-[#006a3b] tabular-nums">₹{remainingForFree}</strong> more for Free Express Delivery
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
        )}

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#e6e3dd] max-w-md mx-auto my-8 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#006a3b]/10 text-[#006a3b] mx-auto flex items-center justify-center">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#1c1b1b] mb-1">{t('cart.empty')}</h3>
              <p className="text-xs text-[#6f7a70]">{t('cart.empty_desc')}</p>
            </div>
            <button
              type="button"
              onClick={() => setCurrentView('home')}
              className="px-6 py-3 rounded-2xl bg-[#006a3b] text-white font-extrabold text-xs hover:bg-[#005530] shadow-md cursor-pointer"
            >
              {t('cart.shop_now')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Items Column */}
            <div className="lg:col-span-2 space-y-3">
              {cart.map(({ product, quantity }) => {
                const locProd = getLocalizedProduct(product, language);
                return (
                  <motion.div
                    key={product.id}
                    layout
                    className="bg-white rounded-2xl p-3.5 border border-[#e6e3dd] flex gap-3.5 shadow-2xs hover:border-[#006a3b]/35 transition-all"
                  >
                    <div className="w-20 h-20 bg-[#f4f2ee] rounded-xl border border-[#e6e3dd] overflow-hidden shrink-0">
                      <img
                        src={locProd.image}
                        alt={locProd.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-[#006a3b] block">
                            {locProd.category}
                            {locProd.origin ? ` · ${locProd.origin}` : ''}
                          </span>
                          <h4 className="font-bold text-sm text-[#1c1b1b] leading-snug break-words">
                            {locProd.name}
                          </h4>
                          <span className="text-[11px] text-[#6f7a70] tabular-nums">
                            ₹{locProd.price} / {locProd.unit}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${locProd.name} from cart`}
                          className="p-1.5 rounded-lg text-[#6f7a70] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center gap-1.5 bg-[#f4f2ee] p-0.5 rounded-lg border border-[#e6e3dd] shrink-0">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-md bg-white shadow-2xs text-[#1c1b1b] flex items-center justify-center hover:bg-[#e6e3dd] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center font-extrabold text-xs text-[#1c1b1b] tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-md bg-[#006a3b] text-white flex items-center justify-center hover:bg-[#005530] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-base font-black text-[#006a3b] whitespace-nowrap tabular-nums">
                          ₹{locProd.price * quantity}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {/* Quick Fresh Pairings */}
              {recommendations.length > 0 && (
                <div className="bg-white rounded-2xl p-4 border border-[#e6e3dd] space-y-3 mt-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6f7a70]">
                    Pair With Fresh Harvest Picks
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {recommendations.map((rec) => {
                      const locRec = getLocalizedProduct(rec, language);
                      return (
                        <div
                          key={`rec-${rec.id}`}
                          className="rounded-xl border border-[#e6e3dd] p-2.5 flex items-center justify-between gap-2 bg-[#faf9f6]"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <img
                              src={locRec.image}
                              alt={locRec.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <h5 className="text-xs font-bold text-[#1c1b1b] truncate">{locRec.name}</h5>
                              <span className="text-[11px] font-bold text-[#006a3b] tabular-nums">
                                ₹{locRec.price}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(rec, 1)}
                            className="px-2.5 py-1 rounded-lg bg-[#006a3b]/10 hover:bg-[#006a3b] text-[#006a3b] hover:text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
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

            {/* Right Summary Column */}
            <div className="space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-[#e6e3dd] shadow-sm space-y-4 sticky top-36">
                <h3 className="font-extrabold text-sm text-[#1c1b1b] border-b border-[#f0eceb] pb-3">
                  Order Summary
                </h3>

                <div className="space-y-2.5 text-xs text-[#3f4941]">
                  <div className="flex justify-between">
                    <span>{t('cart.subtotal')}</span>
                    <span className="font-bold text-[#1c1b1b] tabular-nums">₹{cartSubtotal}</span>
                  </div>

                  <div className="flex justify-between">
                    <span>{t('cart.delivery_fee')}</span>
                    <span className="font-bold text-[#1c1b1b] tabular-nums">
                      {deliveryFee === 0 ? (
                        <span className="text-[#006a3b] font-bold">{t('cart.free_delivery')}</span>
                      ) : (
                        `₹${deliveryFee}`
                      )}
                    </span>
                  </div>

                  <div className="border-t border-[#e6e3dd] pt-3 flex justify-between items-baseline">
                    <span className="font-extrabold text-sm text-[#1c1b1b]">{t('cart.total')}</span>
                    <span className="font-black text-xl text-[#006a3b] tabular-nums">₹{grandTotal}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentView('checkout')}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-98 text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer group"
                >
                  <span>{t('cart.checkout')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <div className="text-[10px] text-center text-[#6f7a70] font-medium flex items-center justify-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#006a3b]" /> Secure Checkout &amp; COD Available
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
