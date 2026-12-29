import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HOTLINKED_IMAGES } from '../../data/mockData';
import { OrderHistoryItem } from '../../types';
import { 
  ArrowLeft, 
  MapPin, 
  Plus, 
  Minus,
  Check, 
  CreditCard, 
  DollarSign, 
  ShieldCheck, 
  Clock, 
  Truck,
  Sparkles
} from 'lucide-react';

export const CheckoutScreen: React.FC = () => {
  const { 
    cart, 
    cartSubtotal, 
    updateQuantity,
    directBuyItem,
    updateDirectBuyQuantity,
    clearDirectBuyItem,
    setCurrentView, 
    savedAddresses,
    selectedAddress, 
    setSelectedAddress,
    openAddAddressModal,
    removeAddress,
    addOrder,
    clearCart,
    userId,
    userPhone,
    userName,
    showToast,
    t,
    storeConfig
  } = useApp();

  const activeDeliverySlots = storeConfig.schedules.deliverySlots.filter((s) => s.active);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    activeDeliverySlots[0]?.id || 'slot-express'
  );
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'upi'>('cod');
  const [deliveryInstructions, setDeliveryInstructions] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkoutItems = directBuyItem ? [directBuyItem] : cart;
  const activeSubtotal = directBuyItem
    ? directBuyItem.product.price * directBuyItem.quantity
    : cartSubtotal;

  const deliveryFee =
    activeSubtotal >= storeConfig.schedules.freeDeliveryThreshold
      ? 0
      : activeSubtotal > 0
      ? storeConfig.schedules.standardDeliveryFee
      : 0;
  const grandTotal = activeSubtotal > 0 ? activeSubtotal + deliveryFee : 0;

  const chosenSlot =
    activeDeliverySlots.find((s) => s.id === selectedSlotId) || activeDeliverySlots[0];

  const handleBack = () => {
    if (directBuyItem) {
      clearDirectBuyItem();
      setCurrentView('home');
    } else {
      setCurrentView('cart');
    }
  };

  const handlePlaceOrder = async () => {
    if (checkoutItems.length === 0) {
      showToast('No items selected for checkout', 'warning');
      setCurrentView('home');
      return;
    }

    if (!userId) {
      showToast('Please sign in with your Supabase account to place an order', 'warning');
      setCurrentView('login');
      return;
    }

    setIsSubmitting(true);

    const newOrder: OrderHistoryItem = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      time: chosenSlot
        ? `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} (${chosenSlot.window})`
        : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      customerName: userName || 'Customer',
      customerPhone: userPhone || '+91 98765 43210',
      itemsCount: checkoutItems.reduce((s, i) => s + i.quantity, 0),
      totalAmount: grandTotal,
      deliveryFee: deliveryFee,
      status: 'OUT FOR DELIVERY',
      address: selectedAddress?.address || 'Standard Delivery Address',
      locationLink: selectedAddress?.locationLink || '',
      paymentStatus: paymentMethod === 'cod' ? 'COD Pending' : 'Paid',
      paymentMethod: paymentMethod === 'cod' ? 'Cash / Pay on Delivery' : 'Instant UPI / Card',
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      slotLabel: chosenSlot ? `${chosenSlot.label} (${chosenSlot.window})` : undefined,
      items: checkoutItems.map((ci) => ({
        id: ci.product.id,
        name: ci.product.name,
        nameTa: ci.product.nameTa,
        price: ci.product.price,
        quantity: ci.quantity,
        unit: ci.product.unit,
        image: ci.product.image,
        category: ci.product.category,
      })),
    };

    const ok = await addOrder(newOrder);
    setIsSubmitting(false);
    if (!ok) return;

    if (directBuyItem) {
      clearDirectBuyItem();
    } else {
      clearCart();
    }
    showToast(`Order confirmed! ${chosenSlot ? chosenSlot.label : 'Express delivery'} initiated.`, 'success');
    setCurrentView('order-success');
  };

  return (
    <div className="min-h-[100dvh] bg-[#fcf9f8] pb-28 md:pb-16">
      
      {/* Top Header */}
      <div className="bg-white border-b border-[#e5e2e1] sticky top-16 z-30 px-4 py-3 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f6f3f2] hover:bg-[#eae7e7] text-xs font-bold text-[#1c1b1b] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#006a3b]" />
            <span>{directBuyItem ? 'Back to Store' : t('checkout.back')}</span>
          </button>

          <h2 className="text-sm font-extrabold text-[#1c1b1b]">
            {t('checkout.title')}
          </h2>

          <div className="text-xs font-bold text-[#006a3b] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> {storeConfig.schedules.expressEtaLabel}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        
        {/* Map Preview Banner */}
        <div className="bg-white rounded-3xl border border-[#e5e2e1] overflow-hidden shadow-md">
          <div className="relative h-44 sm:h-52 w-full bg-[#eae7e7]">
            <img
              src={storeConfig.homeSections.checkoutMapPreviewImage || HOTLINKED_IMAGES.mapSanFrancisco}
              alt="Map Delivery Preview"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
              <div className="text-white flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#fb7800] text-white flex items-center justify-center font-bold text-lg shadow-lg animate-bounce">
                  🛵
                </div>
                <div>
                  <h4 className="font-extrabold text-sm sm:text-base">Target Delivery Pin</h4>
                  <p className="text-xs text-emerald-100">{selectedAddress?.address || 'Select or add a delivery address below'}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Address Selection */}
        <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#006a3b]" />
              <span>Select Saved Address</span>
            </h3>

            <button
              onClick={openAddAddressModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#006a3b]/10 hover:bg-[#006a3b]/20 text-xs font-bold text-[#006a3b] transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> + Add New Address
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedAddresses.map((addr) => {
              const isSelected = selectedAddress?.id === addr.id;
              return (
                <div
                  key={addr.id}
                  onClick={() => setSelectedAddress(addr)}
                  className={`relative text-left p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? 'border-[#006a3b] bg-[#006a3b]/5 shadow-sm'
                      : 'border-[#e5e2e1] hover:border-[#becabe]'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 shrink-0 ${
                      isSelected ? 'border-[#006a3b] bg-[#006a3b] text-white' : 'border-[#6f7a70]'
                    }`}>
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>

                    <div>
                      <span className="text-xs font-black text-[#006a3b] uppercase block mb-1">
                        {addr.type} {addr.isDefault && '• DEFAULT'}
                      </span>
                      <p className="text-xs text-[#1c1b1b] font-medium leading-relaxed">
                        {addr.address}
                      </p>
                    </div>
                  </div>

                  {savedAddresses.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeAddress(addr.id);
                      }}
                      className="text-[10px] font-bold text-gray-400 hover:text-rose-600 px-1.5 py-0.5 rounded hover:bg-rose-50 cursor-pointer transition-colors"
                      title="Remove address"
                    >
                      Remove
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Delivery Schedule Slot Selector */}
        {activeDeliverySlots.length > 0 && (
          <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#006a3b]" />
                <span>Select Delivery Schedule</span>
              </h3>
              <span className="text-[11px] font-bold text-[#6f7a70]">
                {storeConfig.schedules.storeHours}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeDeliverySlots.map((slot) => {
                const isSelected = (chosenSlot?.id || '') === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setSelectedSlotId(slot.id)}
                    className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'border-[#006a3b] bg-[#006a3b]/5 shadow-sm'
                        : 'border-[#e5e2e1] hover:border-[#becabe]'
                    }`}
                  >
                    <div>
                      <span className="font-bold text-xs text-[#1c1b1b] block">{slot.label}</span>
                      <span className="text-[11px] font-semibold text-[#006a3b]">{slot.window}</span>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        isSelected ? 'border-[#006a3b] bg-[#006a3b] text-white' : 'border-[#6f7a70]'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Delivery Instructions */}
        <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-3">
          <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
            <Truck className="w-4 h-4 text-[#006a3b]" />
            <span>{t('checkout.instructions')}</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            {['Leave at doorstep', 'Call on arrival', 'Ring bell once', 'Hand to security'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() =>
                  setDeliveryInstructions((prev) =>
                    prev === preset ? '' : preset
                  )
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  deliveryInstructions === preset
                    ? 'bg-[#006a3b] text-white border-[#006a3b]'
                    : 'bg-[#f6f3f2] text-[#3f4941] border-[#e5e2e1] hover:bg-[#eae7e7]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={deliveryInstructions}
            onChange={(e) => setDeliveryInstructions(e.target.value)}
            placeholder={t('checkout.instructions_placeholder')}
            className="w-full px-3.5 py-2.5 text-xs bg-[#f6f3f2] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:outline-hidden focus:border-[#006a3b]"
          />
        </div>

        {/* Payment Method Selector */}
        <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-xs space-y-4">
          <h3 className="font-extrabold text-sm text-[#1c1b1b] flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#006a3b]" />
            <span>Select Payment Method</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
                paymentMethod === 'cod' ? 'border-[#006a3b] bg-[#006a3b]/5' : 'border-[#e5e2e1]'
              }`}
            >
              <DollarSign className="w-6 h-6 text-[#fb7800] shrink-0" />
              <div>
                <span className="font-bold text-xs text-[#1c1b1b] block">Cash / Pay on Delivery</span>
                <span className="text-[10px] text-[#6f7a70]">Pay cash or scan QR on arrival</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod('upi')}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-center gap-3 ${
                paymentMethod === 'upi' ? 'border-[#006a3b] bg-[#006a3b]/5' : 'border-[#e5e2e1]'
              }`}
            >
              <CreditCard className="w-6 h-6 text-[#006a3b] shrink-0" />
              <div>
                <span className="font-bold text-xs text-[#1c1b1b] block">Instant UPI / Card</span>
                <span className="text-[10px] text-[#6f7a70]">Fast zero-contact prepaid checkout</span>
              </div>
            </button>
          </div>
        </div>

        {/* Final Order Summary Box */}
        <div className="bg-white rounded-3xl p-6 border border-[#e5e2e1] shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-[#f6f3f2] pb-3">
            <h3 className="font-extrabold text-sm text-[#1c1b1b]">
              Final Order Amount
            </h3>
            {directBuyItem && (
              <span className="text-[11px] font-extrabold text-[#fb7800] bg-[#fb7800]/10 px-2.5 py-0.5 rounded-md">
                Direct Buy Express
              </span>
            )}
          </div>

          <div className="space-y-3 text-xs text-[#3f4941]">
            {checkoutItems.map((item) => (
              <div
                key={item.product.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[#faf9f7] border border-[#f0eceb]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-xl object-cover border border-[#e5e2e1] shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="font-bold text-xs text-[#1c1b1b] block truncate">
                      {item.product.name}
                    </span>
                    <span className="text-[11px] text-[#6f7a70]">
                      ₹{item.product.price} per {item.product.unit}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <div className="inline-flex items-center gap-1 bg-white border border-[#e5e2e1] rounded-xl p-0.5">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => {
                        if (directBuyItem) {
                          updateDirectBuyQuantity(item.quantity - 1);
                        } else {
                          updateQuantity(item.product.id, Math.max(1, item.quantity - 1));
                        }
                      }}
                      aria-label="Decrease quantity"
                      className="w-7 h-7 rounded-lg bg-[#f6f3f2] hover:bg-[#eae7e7] disabled:opacity-40 disabled:cursor-not-allowed text-[#1c1b1b] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-extrabold text-[#006a3b] tabular-nums">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (directBuyItem) {
                          updateDirectBuyQuantity(item.quantity + 1);
                        } else {
                          updateQuantity(item.product.id, item.quantity + 1);
                        }
                      }}
                      aria-label="Increase quantity"
                      className="w-7 h-7 rounded-lg bg-[#006a3b] hover:bg-[#005530] text-white flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="font-extrabold text-sm text-[#1c1b1b] tabular-nums w-16 text-right">
                    ₹{item.product.price * item.quantity}
                  </span>
                </div>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-[#f6f3f2]">
              <span>Items Subtotal ({checkoutItems.length})</span>
              <span className="font-bold text-[#1c1b1b] tabular-nums">₹{activeSubtotal}</span>
            </div>
            <div className="flex justify-between">
              <span>Express Hub Delivery</span>
              <span className="font-bold text-[#006a3b] tabular-nums">
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#e5e2e1] pt-3">
              <span className="font-extrabold text-sm text-[#1c1b1b]">Total Payable</span>
              <span className="font-black text-xl text-[#006a3b] tabular-nums">₹{grandTotal}</span>
            </div>
          </div>

          <button
            disabled={isSubmitting}
            onClick={handlePlaceOrder}
            className="w-full py-4 px-6 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-98 text-white font-extrabold text-base shadow-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                <span>Dispatching Driver...</span>
              </span>
            ) : (
              <span>Confirm & Place Order — ₹{grandTotal}</span>
            )}
          </button>
        </div>

      </div>

    </div>
  );
};
