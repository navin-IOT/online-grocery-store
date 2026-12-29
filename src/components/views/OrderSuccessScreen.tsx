import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  MapPin,
  ShoppingBag,
  Clock,
  Receipt,
  Truck,
  PackageCheck,
  Home,
} from 'lucide-react';
import { motion } from 'motion/react';

export const OrderSuccessScreen: React.FC = () => {
  const {
    latestOrderId,
    orders,
    setCurrentView,
    selectedAddress,
    currentLocation,
    storeConfig,
  } = useApp();

  const latestOrder = orders.find((o) => o.id === latestOrderId) || orders[0];
  const displayAddress = latestOrder?.address || selectedAddress?.address || 'Verified Hub Delivery Address';

  return (
    <div className="min-h-[100dvh] bg-[#faf9f6] flex flex-col justify-between py-10 px-4 sm:px-6">
      <div className="max-w-xl mx-auto w-full space-y-6 my-auto">
        {/* Animated Checkmark Circle */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 210, damping: 16 }}
            className="w-20 h-20 rounded-full bg-[#006a3b] text-white flex items-center justify-center mx-auto shadow-xl border-4 border-emerald-200/60"
          >
            <CheckCircle2 className="w-11 h-11" />
          </motion.div>

          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#fb7800] block mb-1">
              Order Confirmed
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1c1b1b]">
              Your Harvest is On Its Way
            </h1>
            <p className="text-xs sm:text-sm text-[#6f7a70] font-medium mt-1 tabular-nums">
              Order Reference: <strong className="text-[#006a3b] font-mono">{latestOrderId}</strong>
              {latestOrder?.slotLabel ? ` · ${latestOrder.slotLabel}` : ''}
            </p>
          </div>
        </div>

        {/* Order Details & Live Dispatch Summary */}
        <div className="bg-white rounded-3xl p-6 border border-[#e6e3dd] shadow-sm text-left space-y-5">
          <div className="flex items-center justify-between border-b border-[#f0eceb] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#006a3b]/10 text-[#006a3b] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">
                  Estimated Express Arrival
                </span>
                <h4 className="font-extrabold text-sm text-[#006a3b]">
                  {storeConfig.schedules.expressEtaLabel}
                </h4>
              </div>
            </div>

            <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[#006a3b] text-xs font-bold">
              {latestOrder?.status || 'OUT FOR DELIVERY'}
            </span>
          </div>

          {/* 3-Step Compact Progress Bar */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-[#006a3b] border border-emerald-200 flex flex-col items-center gap-1">
              <PackageCheck className="w-4 h-4" />
              <span>Fresh Packed</span>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-50 text-[#fb7800] border border-amber-200 flex flex-col items-center gap-1">
              <Truck className="w-4 h-4" />
              <span>EV Dispatched</span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#f4f2ee] text-[#6f7a70] border border-[#e6e3dd] flex flex-col items-center gap-1">
              <Home className="w-4 h-4" />
              <span>Doorstep Drop</span>
            </div>
          </div>

          {/* Delivery Destination */}
          <div className="p-3.5 rounded-2xl bg-[#faf9f6] border border-[#e6e3dd] space-y-1.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#006a3b] mt-0.5 shrink-0" />
              <div className="min-w-0">
                <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">
                  Delivery Destination
                </span>
                <p className="text-xs font-semibold text-[#1c1b1b] break-words">{displayAddress}</p>
                <p className="text-[11px] text-[#6f7a70] mt-0.5">
                  Dispatch Hub: <strong className="text-[#1c1b1b]">{currentLocation}</strong> · Chilled EV Transit
                </p>
                {latestOrder?.deliveryInstructions && (
                  <p className="text-[11px] text-[#006a3b] font-semibold mt-1">
                    Note: &ldquo;{latestOrder.deliveryInstructions}&rdquo;
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Itemized Receipt Preview */}
          {latestOrder && latestOrder.items && latestOrder.items.length > 0 && (
            <div className="space-y-2 border-t border-[#f0eceb] pt-4">
              <div className="flex items-center justify-between text-xs font-bold text-[#1c1b1b]">
                <span>Itemized Receipt ({latestOrder.itemsCount})</span>
                <span className="text-[#6f7a70] font-medium">
                  {latestOrder.paymentMethod || 'Pay on Delivery'} · {latestOrder.paymentStatus}
                </span>
              </div>
              <div className="space-y-1.5 text-xs">
                {latestOrder.items.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex justify-between text-[#3f4941]">
                    <span>
                      {item.name} × {item.quantity} ({item.unit})
                    </span>
                    <span className="font-bold text-[#1c1b1b] tabular-nums">
                      ₹{item.price * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t border-[#f0eceb] font-extrabold text-sm text-[#1c1b1b]">
                  <span>Total Amount</span>
                  <span className="text-[#006a3b] tabular-nums">₹{latestOrder.totalAmount}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={() => setCurrentView('home')}
            className="w-full py-3.5 px-6 rounded-2xl bg-[#006a3b] hover:bg-[#005530] text-white font-extrabold text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Continue Shopping Fresh Produce</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentView('profile')}
            className="w-full py-3 px-6 rounded-2xl bg-white hover:bg-[#f4f2ee] border border-[#e6e3dd] text-[#1c1b1b] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Receipt className="w-4 h-4 text-[#006a3b]" />
            <span>View My Order History</span>
          </button>
        </div>
      </div>
    </div>
  );
};
