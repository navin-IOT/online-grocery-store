import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { HOTLINKED_IMAGES } from '../../data/mockData';
import { OrderHistoryItem, OrderItemSummary } from '../../types';
import { AuthScreens } from './AuthScreens';
import mangoHarvestImg from '../../assets/images/frutgo_mango_harvest_1797494613471.jpg';
import saladBowlImg from '../../assets/images/frutgo_salad_bowl_1797494613780.jpg';
import {
  User,
  MapPin,
  Package,
  Globe,
  LogOut,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Check,
  Phone,
  PhoneCall,
  Edit2,
  Save,
  Pencil,
  Mail,
  Upload,
  X,
  ShoppingBag,
  CheckCircle2,
  Clock,
  Truck,
  ExternalLink,
  CreditCard,
  Plus,
  ArrowRight,
  RotateCcw,
  Leaf,
  Home,
  PackageCheck,
  Camera,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

const PRESET_AVATARS = [
  { name: 'Alex Farmer', url: HOTLINKED_IMAGES.alexFarmerAvatar },
  { name: 'Eleanor Vance', url: HOTLINKED_IMAGES.customerEleanorAvatar },
  { name: 'Concierge Member', url: HOTLINKED_IMAGES.customerServiceAvatar },
  { name: 'Hub Steward', url: HOTLINKED_IMAGES.adminUserAvatar },
];

export const ProfileScreen: React.FC = () => {
  const {
    userId,
    authLoading,
    dataLoading,
    dataError,
    retrySync,
    orders,
    setCurrentView,
    logout,
    language,
    setLanguage,
    savedAddresses,
    selectedAddress,
    setSelectedAddress,
    openAddAddressModal,
    removeAddress,
    userPhone,
    setUserPhone,
    userName,
    userAvatar,
    currentUserEmail,
    updateProfileDetails,
    products,
    addToCart,
    navigateToProduct,
    showToast,
    saladSubscriptions,
    storeConfig,
    t,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'orders' | 'addresses' | 'subscriptions'>('orders');
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [tempPhone, setTempPhone] = useState(userPhone);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Profile editing modal state
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(userName);
  const [editEmail, setEditEmail] = useState(currentUserEmail);
  const [editAvatar, setEditAvatar] = useState(userAvatar);
  const [editPhone, setEditPhone] = useState(userPhone);
  const [avatarLoadError, setAvatarLoadError] = useState(false);
  const [editAvatarLoadError, setEditAvatarLoadError] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-[65dvh] bg-[#f7f6f4] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-[#e5e2e1] p-8 text-center space-y-3 max-w-sm w-full">
          <Loader2 className="w-7 h-7 text-[#006a3b] animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#1c1b1b]">Loading account profile...</p>
        </div>
      </div>
    );
  }

  if (!userId) {
    return <AuthScreens initialRole="customer" targetViewAfterLogin="profile" />;
  }

  const getOrderItems = (order: OrderHistoryItem): OrderItemSummary[] => {
    if (order.items && order.items.length > 0) {
      return order.items;
    }

    const available = products;
    if (available.length === 0) return [];
    const seed = order.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    const statedDeliveryFee =
      order.deliveryFee !== undefined
        ? order.deliveryFee
        : order.totalAmount < 300 && order.totalAmount > 40
        ? 40
        : 0;

    const targetSubtotal = Math.max(1, order.totalAmount - statedDeliveryFee);
    const count = Math.min(order.itemsCount || 1, 4);

    const itemsList: OrderItemSummary[] = [];
    let remainingBudget = targetSubtotal;

    for (let i = 0; i < count; i++) {
      const prod = available[(seed + i) % available.length];
      const isLast = i === count - 1;

      if (isLast) {
        itemsList.push({
          id: prod.id,
          name: prod.name,
          nameTa: prod.nameTa,
          price: remainingBudget,
          quantity: 1,
          unit: prod.unit,
          image: prod.image,
          category: prod.category,
        });
      } else {
        const share = Math.max(1, Math.floor(targetSubtotal / count));
        remainingBudget -= share;
        itemsList.push({
          id: prod.id,
          name: prod.name,
          nameTa: prod.nameTa,
          price: share,
          quantity: 1,
          unit: prod.unit,
          image: prod.image,
          category: prod.category,
        });
      }
    }
    return itemsList;
  };

  const handleToggleOrderExpand = (orderId: string) => {
    setExpandedOrderId((prev) => (prev === orderId ? null : orderId));
  };

  const handleReorderOrder = (order: OrderHistoryItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const orderItems = getOrderItems(order);
    orderItems.forEach((item) => {
      const matchedProd = products.find((p) => p.id === item.id) || {
        id: item.id,
        name: item.name,
        nameTa: item.nameTa,
        category: (item.category as any) || 'Apple',
        price: item.price,
        unit: item.unit,
        rating: 4.9,
        reviewsCount: 40,
        inStock: true,
        stockCount: 50,
        sku: 'SKU-' + item.id,
        image: item.image || HOTLINKED_IMAGES.alphonsoMangoesMain,
        origin: 'Fresh Partner Farm',
      };
      addToCart(matchedProd, item.quantity);
    });
    showToast(`Added all ${orderItems.length} items from ${order.id} to cart`, 'success');
    setCurrentView('cart');
  };

  const handleAddSingleItem = (item: OrderItemSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    const matchedProd = products.find((p) => p.id === item.id) || {
      id: item.id,
      name: item.name,
      nameTa: item.nameTa,
      category: (item.category as any) || 'Apple',
      price: item.price,
      unit: item.unit,
      rating: 4.9,
      reviewsCount: 40,
      inStock: true,
      stockCount: 50,
      sku: 'SKU-' + item.id,
      image: item.image || HOTLINKED_IMAGES.alphonsoMangoesMain,
      origin: 'Fresh Partner Farm',
    };
    addToCart(matchedProd, 1);
  };

  const handleViewProduct = (item: OrderItemSummary, e: React.MouseEvent) => {
    e.stopPropagation();
    const matchedProd = products.find((p) => p.id === item.id) || {
      id: item.id,
      name: item.name,
      nameTa: item.nameTa,
      category: (item.category as any) || 'Apple',
      price: item.price,
      unit: item.unit,
      rating: 4.9,
      reviewsCount: 40,
      inStock: true,
      stockCount: 50,
      sku: 'SKU-' + item.id,
      image: item.image || HOTLINKED_IMAGES.alphonsoMangoesMain,
      origin: 'Fresh Partner Farm',
    };
    navigateToProduct(matchedProd);
  };

  const openEditModal = () => {
    setEditName(userName);
    setEditEmail(currentUserEmail);
    setEditAvatar(userAvatar);
    setEditAvatarLoadError(false);
    setEditPhone(userPhone);
    setIsEditingProfile(true);
  };

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      showToast('Name cannot be empty', 'warning');
      return;
    }

    const ok = await updateProfileDetails({
      fullName: editName.trim(),
      avatarUrl: editAvatar.trim(),
      phone: editPhone.trim() || userPhone,
    });

    if (ok) {
      setAvatarLoadError(false);
      setIsEditingProfile(false);
      showToast('Profile details saved to Supabase', 'success');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setEditAvatar(e.target.result as string);
        showToast('Portrait updated', 'info');
      }
    };
    reader.readAsDataURL(file);
  };

  const getStatusMeta = (status: string) => {
    if (status === 'DELIVERED') {
      return {
        label: t('order.delivered') || 'Delivered',
        classes: 'bg-emerald-50 text-[#006a3b] border-emerald-200',
        Icon: CheckCircle2,
      };
    }
    if (status === 'OUT FOR DELIVERY') {
      return {
        label: t('order.out_for_delivery') || 'Out for Delivery',
        classes: 'bg-amber-50 text-amber-800 border-amber-200',
        Icon: Truck,
      };
    }
    if (status === 'PACKED') {
      return {
        label: t('order.packed') || 'Packed & Ready',
        classes: 'bg-sky-50 text-sky-800 border-sky-200',
        Icon: PackageCheck,
      };
    }
    return {
      label: t('order.processing') || 'Preparing Harvest',
      classes: 'bg-slate-100 text-slate-700 border-slate-200',
      Icon: Clock,
    };
  };

  const handleSavePhone = () => {
    if (!tempPhone.trim()) {
      showToast('Please enter a valid mobile number', 'warning');
      return;
    }
    setUserPhone(tempPhone.trim());
    setIsEditingPhone(false);
    showToast('Delivery phone number updated', 'success');
  };

  const deliveredOrdersCount = orders.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="min-h-[100dvh] bg-[#f7f6f4] pb-28 md:pb-16">
      {/* Main Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">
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
              <span>{dataError || 'Syncing your orders & addresses from Supabase...'}</span>
            </div>
            {dataError && (
              <button
                type="button"
                onClick={() => void retrySync()}
                className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-700 font-bold cursor-pointer inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
            )}
          </div>
        )}
        {/* Realistic Orchard Cover & Member Profile Card */}
        <section className="bg-white rounded-2xl border border-[#e5e2e1] overflow-hidden shadow-xs">
          {/* Orchard Cover Photography */}
          <div className="relative h-32 sm:h-44 w-full bg-[#092b1b] overflow-hidden">
            <img
              src={mangoHarvestImg}
              alt="Fresh farm harvest basket at golden morning light"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-[0.82] contrast-[1.04]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#062014]/90 via-[#062014]/40 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute top-3 right-3 sm:top-4 sm:right-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#082517]/80 border border-white/20 text-emerald-50 text-[11px] font-semibold whitespace-nowrap">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                <span>6km Verified Member</span>
              </span>
            </div>
          </div>

          {/* Identity Header Row */}
          <div className="px-4 sm:px-7 pb-5 sm:pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-12 relative z-10">
              <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                {/* Framed Portrait / FG Monogram Avatar */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0">
                  {userAvatar && !avatarLoadError ? (
                    <img
                      src={userAvatar}
                      alt={userName}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarLoadError(true)}
                      className="w-full h-full rounded-2xl object-cover ring-4 ring-white shadow-md bg-[#f6f3f2]"
                    />
                  ) : (
                    <div className="w-full h-full rounded-2xl ring-4 ring-white shadow-md bg-[#006a3b]/10 text-[#006a3b] font-black text-2xl sm:text-3xl tracking-tight flex items-center justify-center">
                      FG
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={openEditModal}
                    aria-label="Change profile photo"
                    className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-white hover:bg-[#f6f3f2] text-[#1c1b1b] border border-[#e5e2e1] shadow-sm flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#006a3b]" />
                  </button>
                </div>

                {/* Member Name & Unboxed Metadata */}
                <div className="space-y-1 pt-1 sm:pb-0.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-extrabold text-[#1c1b1b] tracking-tight">
                      {userName}
                    </h1>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#006a3b]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified Account</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6f7a70]">
                    <span>{currentUserEmail}</span>
                    <span aria-hidden="true">·</span>
                    <span>{userPhone || '+91 98765 43210'}</span>
                    <span aria-hidden="true">·</span>
                    <span>Member since 2024</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={openEditModal}
                className="self-start sm:self-end inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#dcd8d5] bg-white hover:bg-[#f6f3f2] text-[#1c1b1b] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5 text-[#006a3b]" />
                <span>Edit Profile</span>
              </button>
            </div>

            {/* Clean 3-Column Member Metrics Strip */}
            <div className="mt-5 pt-4 border-t border-[#f0eceb] grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x divide-[#f0eceb]">
              <div className="sm:pr-5">
                <span className="text-[11px] font-medium text-[#6f7a70] block">Total Orders</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-lg font-extrabold text-[#1c1b1b] tabular-nums">
                    {orders.length}
                  </span>
                  <span className="text-[11px] text-[#6f7a70] tabular-nums">
                    {deliveredOrdersCount} delivered
                  </span>
                </div>
              </div>

              <div className="sm:px-5">
                <span className="text-[11px] font-medium text-[#6f7a70] block">Salad Routine</span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-lg font-extrabold text-[#1c1b1b] tabular-nums">
                    {saladSubscriptions.length}
                  </span>
                  <span className="text-[11px] text-[#6f7a70]">200g fresh plans</span>
                </div>
              </div>

              <div className="sm:pl-5">
                <span className="text-[11px] font-medium text-[#6f7a70] block">Primary Dropoff</span>
                <div className="flex items-center gap-1.5 mt-1 text-xs font-bold text-[#1c1b1b] truncate">
                  <MapPin className="w-3.5 h-3.5 text-[#006a3b] shrink-0" />
                  <span className="truncate">
                    {selectedAddress?.address ? selectedAddress.address.split(',')[0] : 'No address added'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Account Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Primary Workspace (8 Columns) */}
          <div className="lg:col-span-8 space-y-5">
            {/* Single-Line Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Account sections"
              className="bg-white rounded-xl p-1.5 border border-[#e5e2e1] flex items-center gap-1 overflow-x-auto no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'orders'}
                onClick={() => setActiveTab('orders')}
                className={`flex-1 min-w-fit px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                  activeTab === 'orders'
                    ? 'bg-[#006a3b] text-white shadow-xs'
                    : 'text-[#3f4941] hover:bg-[#f6f3f2]'
                }`}
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>
                  {t('profile.my_orders') || 'My Orders'} ({orders.length})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'addresses'}
                onClick={() => setActiveTab('addresses')}
                className={`flex-1 min-w-fit px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                  activeTab === 'addresses'
                    ? 'bg-[#006a3b] text-white shadow-xs'
                    : 'text-[#3f4941] hover:bg-[#f6f3f2]'
                }`}
              >
                <MapPin className="w-4 h-4 shrink-0" />
                <span>
                  {t('profile.address_book') || 'Address Book'} ({savedAddresses.length})
                </span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'subscriptions'}
                onClick={() => setActiveTab('subscriptions')}
                className={`flex-1 min-w-fit px-4 py-2.5 rounded-lg text-xs font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                  activeTab === 'subscriptions'
                    ? 'bg-[#006a3b] text-white shadow-xs'
                    : 'text-[#3f4941] hover:bg-[#f6f3f2]'
                }`}
              >
                <Leaf className="w-4 h-4 shrink-0" />
                <span>Salad Plans ({saladSubscriptions.length})</span>
              </button>
            </div>

            {/* TAB 1: ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="font-extrabold text-base text-[#1c1b1b]">
                      {t('profile.recent_orders') || 'Recent Orders'}
                    </h2>
                    <p className="text-xs text-[#6f7a70]">
                      Select any order to inspect fruit varieties, dispatch timeline, and itemized bill
                    </p>
                  </div>
                </div>

                {orders.length === 0 ? (
                  <div className="bg-white rounded-2xl p-10 text-center border border-[#e5e2e1] space-y-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#006a3b] mx-auto flex items-center justify-center">
                      <ShoppingBag className="w-6 h-6" />
                    </div>
                    <h3 className="font-extrabold text-sm text-[#1c1b1b]">No orders placed yet</h3>
                    <p className="text-xs text-[#6f7a70] max-w-xs mx-auto">
                      Explore freshly harvested Alphonso mangoes, apples, and daily 200g fruit bowls.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCurrentView('home')}
                      className="px-5 py-2.5 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] transition-colors cursor-pointer"
                    >
                      Browse Fresh Produce
                    </button>
                  </div>
                ) : (
                  orders.map((order) => {
                    const isExpanded = expandedOrderId === order.id;
                    const orderItems = getOrderItems(order);
                    const itemsSubtotal = orderItems.reduce(
                      (sum, item) => sum + item.price * item.quantity,
                      0
                    );

                    let effectiveDeliveryFee = 0;
                    if (order.deliveryFee !== undefined && order.deliveryFee !== null) {
                      effectiveDeliveryFee = order.deliveryFee;
                    } else if (order.totalAmount && order.totalAmount > itemsSubtotal) {
                      effectiveDeliveryFee = order.totalAmount - itemsSubtotal;
                    } else if (itemsSubtotal < 300) {
                      effectiveDeliveryFee = 40;
                    }

                    const effectiveTotal = itemsSubtotal + effectiveDeliveryFee;
                    const totalQty =
                      order.itemsCount || orderItems.reduce((s, i) => s + i.quantity, 0);
                    const statusMeta = getStatusMeta(order.status);
                    const StatusIcon = statusMeta.Icon;

                    return (
                      <article
                        key={order.id}
                        className={`bg-white rounded-2xl border transition-colors overflow-hidden ${
                          isExpanded
                            ? 'border-[#006a3b] shadow-sm'
                            : 'border-[#e5e2e1] hover:border-[#becabe]'
                        }`}
                      >
                        {/* Order Summary Header */}
                        <div
                          onClick={() => handleToggleOrderExpand(order.id)}
                          className="p-4 sm:p-5 cursor-pointer select-none space-y-4"
                        >
                          {/* Top Row: Order ID, Status, Price, Reorder */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <span className="font-mono font-bold text-xs sm:text-sm text-[#1c1b1b] tabular-nums">
                                {order.id}
                              </span>

                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-bold whitespace-nowrap ${statusMeta.classes}`}
                              >
                                <StatusIcon className="w-3 h-3" />
                                <span>{statusMeta.label}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-2.5">
                              <span className="font-extrabold text-base text-[#1c1b1b] tabular-nums">
                                ₹{effectiveTotal.toFixed(0)}
                              </span>

                              <button
                                type="button"
                                onClick={(e) => handleReorderOrder(order, e)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#006a3b] hover:bg-[#005530] text-white font-bold text-xs cursor-pointer transition-colors whitespace-nowrap shrink-0"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>{t('profile.reorder') || 'Reorder'}</span>
                              </button>
                            </div>
                          </div>

                          {/* Product Photo Strip + Title Summary */}
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="flex items-center -space-x-2 shrink-0">
                                {orderItems.slice(0, 3).map((item, idx) => (
                                  <img
                                    key={`${item.id}-thumb-${idx}`}
                                    src={item.image || HOTLINKED_IMAGES.alphonsoMangoesMain}
                                    alt={item.name}
                                    referrerPolicy="no-referrer"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        HOTLINKED_IMAGES.alphonsoMangoesMain;
                                    }}
                                    className="w-11 h-11 rounded-xl object-cover border-2 border-white shadow-xs bg-[#f6f3f2]"
                                  />
                                ))}
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-[#1c1b1b] truncate">
                                  {orderItems
                                    .slice(0, 2)
                                    .map((i) => (language === 'ta' && i.nameTa ? i.nameTa : i.name))
                                    .join(', ')}
                                  {orderItems.length > 2 ? ` +${orderItems.length - 2} more` : ''}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#6f7a70] mt-0.5">
                                  <span className="tabular-nums">
                                    {order.date} · {order.time}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums">
                                    {totalQty} {totalQty === 1 ? 'item' : 'items'}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate max-w-[200px] sm:max-w-[260px]">
                                    {order.address.split(',')[0]}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={isExpanded ? 'Hide order details' : 'View order details'}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#006a3b] hover:text-[#004d2a] whitespace-nowrap shrink-0 cursor-pointer pl-2"
                            >
                              <span className="hidden sm:inline">
                                {isExpanded ? 'Hide Receipt' : 'View Receipt'}
                              </span>
                              {isExpanded ? (
                                <ChevronUp className="w-4 h-4" />
                              ) : (
                                <ChevronDown className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Expanded Receipt & Timeline */}
                        {isExpanded && (
                          <div className="border-t border-[#f0eceb] bg-[#faf9f7] p-4 sm:p-5 space-y-5">
                            {/* Ordered Produce Breakdown */}
                            <div className="space-y-2.5">
                              <div className="flex items-center justify-between">
                                <h3 className="text-xs font-extrabold text-[#1c1b1b]">
                                  Items Ordered ({orderItems.length})
                                </h3>
                                <span className="text-[11px] text-[#6f7a70]">
                                  Cold-chain harvested & packed
                                </span>
                              </div>

                              <div className="bg-white rounded-xl border border-[#e5e2e1] divide-y divide-[#f0eceb]">
                                {orderItems.map((item, idx) => (
                                  <div
                                    key={`${item.id}-${idx}`}
                                    className="p-3 sm:p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                  >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                      <img
                                        src={item.image || HOTLINKED_IMAGES.alphonsoMangoesMain}
                                        alt={item.name}
                                        referrerPolicy="no-referrer"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src =
                                            HOTLINKED_IMAGES.alphonsoMangoesMain;
                                        }}
                                        className="w-12 h-12 rounded-xl object-cover border border-[#e5e2e1] shrink-0 bg-[#f6f3f2]"
                                      />
                                      <div className="min-w-0 flex-1">
                                        <h4 className="font-bold text-xs sm:text-sm text-[#1c1b1b] truncate">
                                          {language === 'ta' && item.nameTa ? item.nameTa : item.name}
                                        </h4>
                                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6f7a70] mt-0.5 tabular-nums">
                                          <span>
                                            ₹{item.price} / {item.unit}
                                          </span>
                                          <span aria-hidden="true">·</span>
                                          <span>
                                            Qty: {item.quantity} {item.unit}
                                          </span>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#f0eceb]">
                                      <span className="font-extrabold text-sm text-[#1c1b1b] tabular-nums">
                                        ₹{(item.price * item.quantity).toFixed(0)}
                                      </span>

                                      <div className="flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={(e) => handleAddSingleItem(item, e)}
                                          className="p-1.5 rounded-lg bg-[#f6f3f2] hover:bg-emerald-50 text-[#006a3b] transition-colors cursor-pointer"
                                          title="Add item to cart"
                                        >
                                          <Plus className="w-4 h-4" />
                                        </button>

                                        <button
                                          type="button"
                                          onClick={(e) => handleViewProduct(item, e)}
                                          className="px-2.5 py-1.5 rounded-lg border border-[#e5e2e1] hover:bg-[#f6f3f2] text-[11px] font-bold text-[#1c1b1b] transition-colors cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
                                        >
                                          <span>Details</span>
                                          <ArrowRight className="w-3 h-3 text-[#6f7a70]" />
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Delivery Progress & Bill Summary */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Step Dispatch Timeline */}
                              <div className="bg-white p-4 rounded-xl border border-[#e5e2e1] space-y-3">
                                <h4 className="font-bold text-xs text-[#1c1b1b] flex items-center gap-2">
                                  <Truck className="w-4 h-4 text-[#006a3b]" />
                                  <span>Delivery Tracking</span>
                                </h4>

                                <div className="relative pl-6 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-px before:bg-[#e5e2e1]">
                                  <div className="relative flex items-center justify-between text-xs">
                                    <div className="absolute -left-6 w-4 h-4 rounded-full bg-[#006a3b] text-white flex items-center justify-center">
                                      <Check className="w-2.5 h-2.5" />
                                    </div>
                                    <span className="font-semibold text-[#1c1b1b]">
                                      Order Confirmed
                                    </span>
                                    <span className="text-[11px] text-[#6f7a70] tabular-nums">
                                      {order.time}
                                    </span>
                                  </div>

                                  <div className="relative flex items-center gap-2 text-xs">
                                    <div
                                      className={`absolute -left-6 w-4 h-4 rounded-full flex items-center justify-center ${
                                        order.status === 'PROCESSING'
                                          ? 'bg-amber-600 text-white'
                                          : 'bg-[#006a3b] text-white'
                                      }`}
                                    >
                                      <PackageCheck className="w-2.5 h-2.5" />
                                    </div>
                                    <span className="font-semibold text-[#1c1b1b]">
                                      Fresh Picked & Chilled Packing
                                    </span>
                                  </div>

                                  <div className="relative flex items-center gap-2 text-xs">
                                    <div
                                      className={`absolute -left-6 w-4 h-4 rounded-full flex items-center justify-center ${
                                        order.status === 'OUT FOR DELIVERY'
                                          ? 'bg-[#fb7800] text-white'
                                          : order.status === 'DELIVERED'
                                          ? 'bg-[#006a3b] text-white'
                                          : 'bg-[#e5e2e1] text-[#6f7a70]'
                                      }`}
                                    >
                                      <Truck className="w-2.5 h-2.5" />
                                    </div>
                                    <span className="font-semibold text-[#1c1b1b]">
                                      EV Rider En Route (6km Hub)
                                    </span>
                                  </div>

                                  <div className="relative flex items-center gap-2 text-xs">
                                    <div
                                      className={`absolute -left-6 w-4 h-4 rounded-full flex items-center justify-center ${
                                        order.status === 'DELIVERED'
                                          ? 'bg-[#006a3b] text-white'
                                          : 'bg-[#e5e2e1] text-[#6f7a70]'
                                      }`}
                                    >
                                      <Home className="w-2.5 h-2.5" />
                                    </div>
                                    <span
                                      className={
                                        order.status === 'DELIVERED'
                                          ? 'font-bold text-[#006a3b]'
                                          : 'text-[#6f7a70]'
                                      }
                                    >
                                      Delivered to Doorstep
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Itemized Payment Ledger */}
                              <div className="bg-white p-4 rounded-xl border border-[#e5e2e1] flex flex-col justify-between space-y-3">
                                <div className="space-y-2.5">
                                  <h4 className="font-bold text-xs text-[#1c1b1b] flex items-center gap-2">
                                    <CreditCard className="w-4 h-4 text-[#006a3b]" />
                                    <span>Payment Summary</span>
                                  </h4>

                                  <div className="space-y-2 text-xs text-[#3f4941]">
                                    <div className="flex justify-between items-center">
                                      <span>
                                        Produce Subtotal ({orderItems.length}{' '}
                                        {orderItems.length === 1 ? 'item' : 'items'})
                                      </span>
                                      <span className="font-bold text-[#1c1b1b] tabular-nums">
                                        ₹{itemsSubtotal.toFixed(0)}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                      <span>1-Hour Hub Express</span>
                                      <span
                                        className={`font-bold tabular-nums ${
                                          effectiveDeliveryFee === 0
                                            ? 'text-[#006a3b]'
                                            : 'text-[#1c1b1b]'
                                        }`}
                                      >
                                        {effectiveDeliveryFee === 0
                                          ? 'Free (₹300+)'
                                          : `₹${effectiveDeliveryFee}`}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center border-t border-[#f0eceb] pt-2 font-extrabold text-sm text-[#1c1b1b]">
                                      <span>Total</span>
                                      <span className="text-[#006a3b] tabular-nums">
                                        ₹{effectiveTotal.toFixed(0)}
                                      </span>
                                    </div>
                                    <div className="flex justify-between items-center text-[11px] text-[#6f7a70]">
                                      <span>Payment</span>
                                      <span className="font-medium text-[#1c1b1b]">
                                        {order.paymentMethod || 'Pay on Delivery'} ·{' '}
                                        {order.paymentStatus || 'Paid'}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                {order.locationLink && (
                                  <a
                                    href={order.locationLink}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="w-full py-2 px-3 rounded-lg bg-[#f6f3f2] hover:bg-emerald-50 text-[#006a3b] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                  >
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>Open Delivery GPS Pin</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </div>
            )}

            {/* TAB 2: ADDRESSES & CONTACT */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div>
                    <h2 className="font-extrabold text-base text-[#1c1b1b]">
                      {t('profile.saved_addresses') || 'Saved Addresses'}
                    </h2>
                    <p className="text-xs text-[#6f7a70]">
                      Select your active 6km delivery dropoff location
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openAddAddressModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t('checkout.add_address') || 'Add Address'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {savedAddresses.map((addr) => {
                    const isSelected = selectedAddress?.id === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddress(addr)}
                        className={`rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 bg-white ${
                          isSelected
                            ? 'border-[#006a3b] ring-1 ring-[#006a3b]/20 shadow-xs'
                            : 'border-[#e5e2e1] hover:border-[#becabe]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold text-[#1c1b1b]">
                                {addr.type}
                              </span>
                              {addr.isDefault && (
                                <span className="text-[11px] font-medium text-[#6f7a70]">
                                  · Default
                                </span>
                              )}
                            </div>

                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                                isSelected
                                  ? 'bg-[#006a3b] border-[#006a3b] text-white'
                                  : 'border-[#dcd8d5] bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3" />}
                            </span>
                          </div>

                          <p className="text-xs text-[#3f4941] leading-relaxed">{addr.address}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#f0eceb] text-[11px]">
                          <span
                            className={`font-bold ${
                              isSelected ? 'text-[#006a3b]' : 'text-[#6f7a70]'
                            }`}
                          >
                            {isSelected ? t('profile.active_pin') || 'Active Delivery Pin' : 'Tap to select'}
                          </span>

                          {savedAddresses.length > 1 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeAddress(addr.id);
                              }}
                              className="font-bold text-[#6f7a70] hover:text-rose-600 transition-colors cursor-pointer"
                            >
                              {t('profile.remove') || 'Remove'}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Delivery Phone Verification */}
                <div className="bg-white rounded-2xl p-5 border border-[#e5e2e1] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-[#1c1b1b] flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#006a3b]" />
                      <span>{t('profile.contact_phone') || 'Delivery Contact Number'}</span>
                    </h3>
                    {!isEditingPhone ? (
                      <button
                        type="button"
                        onClick={() => {
                          setTempPhone(userPhone);
                          setIsEditingPhone(true);
                        }}
                        className="px-3 py-1.5 rounded-lg border border-[#e5e2e1] hover:bg-[#f6f3f2] text-[#1c1b1b] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#006a3b]" />
                        <span>{t('profile.edit_phone') || 'Edit'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSavePhone}
                        className="px-3 py-1.5 rounded-lg bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{t('profile.save_phone') || 'Save'}</span>
                      </button>
                    )}
                  </div>

                  {!isEditingPhone ? (
                    <div className="flex items-center justify-between bg-[#faf9f7] p-3.5 rounded-xl border border-[#f0eceb]">
                      <div>
                        <span className="text-[11px] font-medium text-[#6f7a70] block">
                          {t('profile.verified_mobile') || 'Verified Mobile for Driver Calls'}
                        </span>
                        <span className="text-sm font-extrabold text-[#1c1b1b] tabular-nums">
                          {userPhone || '+91 98765 43210'}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#006a3b]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t('profile.active_sms') || 'SMS Active'}</span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="tel"
                        value={tempPhone}
                        onChange={(e) => setTempPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="flex-1 px-3.5 py-2 text-xs bg-[#faf9f7] border border-[#006a3b] rounded-xl text-[#1c1b1b] font-bold focus:outline-hidden"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleSavePhone}
                          className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] cursor-pointer"
                        >
                          {t('profile.save_phone') || 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingPhone(false)}
                          className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-[#f6f3f2] text-[#6f7a70] text-xs font-bold hover:bg-gray-200 cursor-pointer"
                        >
                          {t('profile.cancel') || 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: SALAD SUBSCRIPTIONS */}
            {activeTab === 'subscriptions' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                  <div>
                    <h2 className="font-extrabold text-base text-[#1c1b1b]">
                      200g Daily Fruit Salad Subscriptions ({saladSubscriptions.length})
                    </h2>
                    <p className="text-xs text-[#6f7a70]">
                      Freshly diced morning bowls delivered daily · Pure Fruit (₹30) or with 5 Dates & 5 Almonds (₹45)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const saladProd =
                        products.find((p) => p.id === 'prod-special-fruit-salad') ||
                        products.find((p) => p.category === 'Salads');
                      if (saladProd) navigateToProduct(saladProd);
                      else setCurrentView('home');
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Subscribe New</span>
                  </button>
                </div>

                {saladSubscriptions.length === 0 ? (
                  <div className="bg-white rounded-2xl p-8 text-center border border-[#e5e2e1] space-y-3">
                    <img
                      src={saladBowlImg}
                      alt="200g freshly prepared fruit salad bowl"
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-2xl object-cover mx-auto shadow-xs"
                    />
                    <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                      No active fruit salad subscriptions
                    </h3>
                    <p className="text-xs text-[#6f7a70] max-w-sm mx-auto">
                      Start a morning harvest habit with freshly diced 200g fruit bowls delivered straight to your doorstep.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const saladProd =
                          products.find((p) => p.id === 'prod-special-fruit-salad') ||
                          products.find((p) => p.category === 'Salads');
                        if (saladProd) navigateToProduct(saladProd);
                        else setCurrentView('home');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451] transition-colors cursor-pointer"
                    >
                      Explore 200g Salad Plans
                    </button>
                  </div>
                ) : (
                  saladSubscriptions.map((sub) => {
                    const percentDone = Math.round((sub.deliveredDays / sub.totalDays) * 100);
                    return (
                      <div
                        key={sub.id}
                        className="bg-white rounded-2xl p-5 border border-[#e5e2e1] space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#f0eceb]">
                          <div className="flex items-center gap-3">
                            <img
                              src={saladBowlImg}
                              alt="200g Daily Fruit Salad Bowl"
                              referrerPolicy="no-referrer"
                              className="w-14 h-14 rounded-xl object-cover shrink-0 border border-[#e5e2e1]"
                            />
                            <div className="space-y-1">
                              <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                                {sub.variety === 'fruits_only'
                                  ? 'Pure Fruit Salad (200g Bowl)'
                                  : 'Fruit Salad + 5 Dates & 5 Almonds (200g)'}
                              </h3>
                              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#6f7a70] tabular-nums">
                                <span className="font-mono text-[#1c1b1b]">{sub.id}</span>
                                <span aria-hidden="true">·</span>
                                <span>{sub.planLabel}</span>
                                <span aria-hidden="true">·</span>
                                <span>
                                  {sub.startDate} to {sub.endDate}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="sm:text-right">
                            <span className="text-base font-extrabold text-[#006a3b] tabular-nums block">
                              ₹{sub.totalAmount}
                            </span>
                            <span className="text-[11px] text-[#6f7a70] tabular-nums">
                              ₹{sub.pricePerDay}/day
                            </span>
                          </div>
                        </div>

                        {/* Today's Delivery Status */}
                        <div
                          className={`p-3.5 rounded-xl flex items-center justify-between gap-3 text-xs border ${
                            sub.isDeliveredToday
                              ? 'bg-emerald-50/70 border-emerald-200 text-[#005530]'
                              : 'bg-amber-50/70 border-amber-200 text-amber-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {sub.isDeliveredToday ? (
                              <CheckCircle2 className="w-4 h-4 text-[#006a3b] shrink-0" />
                            ) : (
                              <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                            )}
                            <div>
                              <span className="font-bold block">
                                {sub.isDeliveredToday
                                  ? "Today's 200g Salad Delivered"
                                  : "Today's Morning Bowl in Transit"}
                              </span>
                              <span className="text-[11px] opacity-85">
                                {sub.isDeliveredToday
                                  ? 'Left fresh at your morning doorstep slot'
                                  : 'Preparing fresh-cut delivery on morning route'}
                              </span>
                            </div>
                          </div>

                          <span className="text-[11px] font-bold whitespace-nowrap shrink-0">
                            {sub.isDeliveredToday ? 'Delivered' : 'Scheduled'}
                          </span>
                        </div>

                        {/* Progress Tracker */}
                        <div className="space-y-2 bg-[#faf9f7] p-4 rounded-xl border border-[#f0eceb]">
                          <div className="flex items-center justify-between text-xs tabular-nums">
                            <span className="font-bold text-[#1c1b1b]">
                              Delivered: <span className="text-[#006a3b]">{sub.deliveredDays} days</span>
                            </span>
                            <span className="font-bold text-[#1c1b1b]">
                              Remaining:{' '}
                              <span className="text-amber-700">{sub.remainingDays} days</span>
                            </span>
                          </div>

                          <div className="w-full h-2 rounded-full bg-[#e5e2e1] overflow-hidden">
                            <div
                              className="h-full bg-[#006a3b] rounded-full transition-all duration-500"
                              style={{ width: `${percentDone}%` }}
                            />
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-[#6f7a70] tabular-nums">
                            <span>
                              {sub.totalDays}-day plan ({percentDone}% complete)
                            </span>
                            <span>{sub.customerAddress.split(',')[0]}</span>
                          </div>
                        </div>

                        {/* Delivery History Log */}
                        {sub.deliveryHistory && sub.deliveryHistory.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[11px] font-bold text-[#6f7a70] block">
                              Recent Morning Dropoffs ({sub.deliveryHistory.length})
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {sub.deliveryHistory.map((h, idx) => (
                                <span
                                  key={idx}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#faf9f7] border border-[#e5e2e1] text-[#1c1b1b] text-[11px] font-medium tabular-nums"
                                >
                                  <CheckCircle2 className="w-3 h-3 text-[#006a3b]" />
                                  <span>{h.date}</span>
                                  {h.deliveredAt && (
                                    <span className="text-[#6f7a70]">· {h.deliveredAt}</span>
                                  )}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Right Concierge & Preferences Sidebar (4 Columns) */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Admin Support Desk Card */}
            {(() => {
              const adminPhone = (storeConfig.brand.supportPhone || '').trim();
              const adminTelHref = adminPhone.replace(/[^+\d]/g, '');
              const supportHoursText =
                (storeConfig.brand.supportHours || '').trim() || 'Available for live order help';
              return (
                <div className="bg-white rounded-2xl p-5 border border-[#e5e2e1] space-y-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={HOTLINKED_IMAGES.customerServiceAvatar}
                      alt="FrutGo Support Specialist"
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-xl object-cover border border-[#e5e2e1] shrink-0"
                    />
                    <div>
                      <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                        Harvest Support Desk
                      </h3>
                      <p className="text-xs text-[#6f7a70]">{supportHoursText}</p>
                    </div>
                  </div>

                  <div className="bg-[#faf9f7] p-3.5 rounded-xl border border-[#f0eceb] space-y-1">
                    <span className="text-[11px] font-medium text-[#6f7a70] block">
                      Admin Direct Helpline
                    </span>
                    <span className="text-sm font-extrabold text-[#1c1b1b] tabular-nums block">
                      {adminPhone || 'Not configured yet'}
                    </span>
                  </div>

                  {adminTelHref ? (
                    <a
                      href={`tel:${adminTelHref}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#006a3b] hover:bg-[#005530] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Call Admin Support</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full py-2.5 px-4 rounded-xl bg-[#e5e2e1] text-[#6f7a70] text-xs font-bold flex items-center justify-center gap-2 cursor-not-allowed whitespace-nowrap"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Add Admin Number in Storefront CMS</span>
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Language Preference */}
            <div className="bg-white rounded-2xl p-5 border border-[#e5e2e1] space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#006a3b]" />
                <h3 className="font-extrabold text-sm text-[#1c1b1b]">
                  {t('profile.lang_heading') || 'Language Preference'}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLanguage('en');
                    showToast('Language set to English');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-[#006a3b] text-white border-[#006a3b]'
                      : 'bg-[#faf9f7] text-[#1c1b1b] border-[#e5e2e1] hover:bg-[#f0eceb]'
                  }`}
                >
                  <span>{t('profile.lang_en') || 'English'}</span>
                  {language === 'en' && <Check className="w-3.5 h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLanguage('ta');
                    showToast('மொழி தமிழ் மொழியாக மாற்றப்பட்டது');
                  }}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-between whitespace-nowrap ${
                    language === 'ta'
                      ? 'bg-[#006a3b] text-white border-[#006a3b]'
                      : 'bg-[#faf9f7] text-[#1c1b1b] border-[#e5e2e1] hover:bg-[#f0eceb]'
                  }`}
                >
                  <span>{t('profile.lang_ta') || 'தமிழ்'}</span>
                  {language === 'ta' && <Check className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Sign Out */}
            <button
              type="button"
              onClick={() => {
                logout();
                showToast('Signed out of customer account', 'info');
              }}
              className="w-full py-3 rounded-2xl bg-white border border-[#e5e2e1] text-rose-600 hover:bg-rose-50 hover:border-rose-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('profile.sign_out') || 'Sign Out'}</span>
            </button>
          </aside>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditingProfile && (
        <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#e5e2e1] space-y-5 relative">
            <div className="flex items-center justify-between border-b border-[#f0eceb] pb-3">
              <div>
                <h2 className="font-extrabold text-base text-[#1c1b1b]">Edit Profile</h2>
                <p className="text-xs text-[#6f7a70]">
                  Update your portrait, name, email, and contact number
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg hover:bg-[#f6f3f2] text-[#6f7a70] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Portrait Section */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-[#1c1b1b] block">Profile Photo</label>

              <div className="flex items-center gap-4">
                {editAvatar && !editAvatarLoadError ? (
                  <img
                    src={editAvatar}
                    alt="Profile preview"
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-2xl object-cover border border-[#e5e2e1] shrink-0"
                    onError={() => setEditAvatarLoadError(true)}
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl border border-[#006a3b]/20 bg-[#006a3b]/10 text-[#006a3b] font-black text-lg tracking-tight flex items-center justify-center shrink-0">
                    FG
                  </div>
                )}

                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#f6f3f2] hover:bg-emerald-50 text-[#006a3b] font-bold text-xs cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          setEditAvatarLoadError(false);
                          handleFileUpload(e);
                        }}
                        className="hidden"
                      />
                    </label>
                    {editAvatar && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditAvatar('');
                          setEditAvatarLoadError(false);
                        }}
                        className="px-2.5 py-1.5 rounded-lg border border-[#e5e2e1] hover:bg-[#f6f3f2] text-[#3f4941] font-bold text-xs cursor-pointer transition-colors"
                      >
                        Use FG
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-[#6f7a70]">Or choose a portrait below</p>
                </div>
              </div>

              <input
                type="url"
                value={editAvatar}
                onChange={(e) => setEditAvatar(e.target.value)}
                placeholder="Paste portrait URL"
                className="w-full px-3.5 py-2 text-xs bg-[#faf9f7] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] focus:bg-white focus:border-[#006a3b] outline-hidden"
              />

              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {PRESET_AVATARS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setEditAvatar(preset.url)}
                    className={`p-0.5 rounded-xl border-2 transition-transform cursor-pointer shrink-0 ${
                      editAvatar === preset.url
                        ? 'border-[#006a3b] scale-105'
                        : 'border-transparent hover:border-[#dcd8d5]'
                    }`}
                    title={preset.name}
                  >
                    <img
                      src={preset.url}
                      alt={preset.name}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#faf9f7] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-semibold focus:bg-white focus:border-[#006a3b] outline-hidden"
                  placeholder="Your name"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#faf9f7] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-semibold focus:bg-white focus:border-[#006a3b] outline-hidden"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Mobile Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6f7a70]" />
                <input
                  type="tel"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[#faf9f7] border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-semibold focus:bg-white focus:border-[#006a3b] outline-hidden"
                  placeholder="+91 98765 43210"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#f0eceb]">
              <button
                type="button"
                onClick={() => setIsEditingProfile(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#e5e2e1] text-xs font-bold text-[#3f4941] hover:bg-[#f6f3f2] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveProfile}
                className="flex-1 py-2.5 rounded-xl bg-[#006a3b] hover:bg-[#005530] text-white font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
