import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { getLocalizedProduct } from '../../data/translations';
import { 
  ArrowLeft, 
  Star, 
  Plus, 
  Minus, 
  Heart, 
  ShoppingBag, 
  Truck, 
  CheckCircle2,
  MessageSquare,
  Send,
  UserCheck,
  Calendar,
  Sparkles,
  Zap
} from 'lucide-react';
import { motion } from 'motion/react';

export const ProductDetailScreen: React.FC = () => {
  const { 
    selectedProduct, 
    products,
    navigateToProduct,
    setCurrentView, 
    addToCart, 
    buyNow,
    openCartDrawer,
    isFavorite,
    toggleFavorite,
    showToast, 
    t, 
    language, 
    reviews, 
    addReview,
    addSaladSubscription,
    userName,
    userPhone,
    selectedAddress,
    storeConfig
  } = useApp();
  
  const isSalad = Boolean(
    selectedProduct &&
      (selectedProduct.id === 'prod-special-fruit-salad' ||
        selectedProduct.category === 'Salads' ||
        selectedProduct.isFruitSaladSubscriptionProduct)
  );

  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(selectedProduct?.image || '');

  useEffect(() => {
    if (selectedProduct) {
      setActiveImage(selectedProduct.image);
      setQuantity(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [selectedProduct?.id, selectedProduct?.image]);

  // Fruit Salad Subscription & Variety States (driven live by Admin storeConfig)
  const [saladVariety, setSaladVariety] = useState<'fruits_only' | 'fruits_dates_almonds'>('fruits_only');
  const [subscriptionPlan, setSubscriptionPlan] = useState<'weekly' | 'monthly' | 'single'>('weekly');

  const saladPlanCfg = storeConfig.saladPlan;
  const varietyPricePerDay =
    saladVariety === 'fruits_only' ? saladPlanCfg.purePricePerDay : saladPlanCfg.deluxePricePerDay;
  const varietyLabel =
    saladVariety === 'fruits_only' ? saladPlanCfg.pureTitle : saladPlanCfg.deluxeTitle;
  const varietyLabelTa =
    saladVariety === 'fruits_only'
      ? 'தூய பழ சாலட் கிண்ணம் (200 கிராம்)'
      : 'பழ சாலட் + 5 பேரீச்சம்பழம் & 5 பாதாம் (200 கிராம்)';

  const planTotalDays =
    subscriptionPlan === 'weekly'
      ? saladPlanCfg.weeklyDays
      : subscriptionPlan === 'monthly'
      ? saladPlanCfg.monthlyDays
      : 1;
  const planTotalAmount = varietyPricePerDay * planTotalDays;

  // New review form states
  const [newReviewAuthor, setNewReviewAuthor] = useState(userName || 'Customer');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  if (!selectedProduct) {
    return (
      <div className="min-h-[65dvh] bg-[#fcf9f8] flex items-center justify-center p-6">
        <div className="max-w-sm w-full bg-white rounded-3xl border border-[#e5e2e1] p-8 text-center space-y-4 shadow-xs">
          <h2 className="font-extrabold text-base text-[#1c1b1b]">No Product Selected</h2>
          <p className="text-xs text-[#6f7a70]">
            Select fresh produce from the storefront to inspect harvest details and reviews.
          </p>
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

  const localizedProd = getLocalizedProduct(selectedProduct, language);
  const productIsFavorite = isFavorite(selectedProduct.id);

  // Filter reviews for this product or general reviews
  const productReviews = reviews.filter(
    (r) => r.productId === selectedProduct.id || (!r.productId && r.productName === selectedProduct.name)
  );

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) {
      showToast('Please enter your review feedback text', 'warning');
      return;
    }

    setIsSubmittingReview(true);
    await addReview({
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      author: newReviewAuthor.trim() || 'Verified Customer',
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      status: 'approved'
    });

    setNewReviewComment('');
    setIsSubmittingReview(false);
  };

  // Gallery thumbnail list
  const galleryImages = [
    selectedProduct.image,
    ...(selectedProduct.gallery || [])
  ];

  const handleAddToCart = () => {
    if (isSalad) {
      const customSaladProd = {
        ...selectedProduct,
        name: varietyLabel,
        price: varietyPricePerDay
      };
      addToCart(customSaladProd, quantity);
    } else {
      addToCart(selectedProduct, quantity);
    }
    openCartDrawer();
  };

  const handleBuyNow = () => {
    if (isSalad) {
      const customSaladProd = {
        ...selectedProduct,
        name: varietyLabel,
        price: varietyPricePerDay
      };
      buyNow(customSaladProd, quantity);
    } else {
      buyNow(selectedProduct, quantity);
    }
  };

  const handleSubscribe = async () => {
    if (subscriptionPlan === 'single') {
      handleAddToCart();
      return;
    }

    const ok = await addSaladSubscription({
      customerName: userName || 'Customer',
      customerPhone: userPhone || '+91 98765 43210',
      customerAddress: selectedAddress?.address || 'Standard Delivery Address',
      customerLocationLink: selectedAddress?.locationLink || '',
      variety: saladVariety,
      varietyLabel,
      varietyLabelTa,
      plan: subscriptionPlan,
      planLabel:
        subscriptionPlan === 'weekly'
          ? `Weekly Subscription (${saladPlanCfg.weeklyDays} Days)`
          : `Monthly Subscription (${saladPlanCfg.monthlyDays} Days)`,
      weightGrams: saladPlanCfg.weightGrams || 200,
      pricePerDay: varietyPricePerDay,
      totalAmount: planTotalAmount
    });

    if (ok) {
      setCurrentView('profile');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#fcf9f8] pb-28 md:pb-16">
      
      {/* Top Header Bar */}
      <div className="bg-white border-b border-[#e5e2e1] sticky top-16 z-30 px-4 py-3 shadow-xs">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => setCurrentView('home')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f6f3f2] hover:bg-[#eae7e7] text-xs font-bold text-[#1c1b1b] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#006a3b]" />
            <span>{t('prod.back_to_market')}</span>
          </button>

          <span className="text-xs font-bold text-[#6f7a70] uppercase tracking-wider">
            {localizedProd.category} {t('prod.selection')}
          </span>

          <button
            type="button"
            onClick={() => toggleFavorite(selectedProduct.id)}
            aria-label={productIsFavorite ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`p-2 rounded-full border transition-colors cursor-pointer ${
              productIsFavorite ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-white border-[#e5e2e1] text-[#6f7a70]'
            }`}
          >
            <Heart className={`w-4 h-4 ${productIsFavorite ? 'fill-rose-500' : ''}`} />
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        
        {/* Main Product Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#e5e2e1] product-card-shadow">
          
          {/* Gallery Column */}
          <div className="space-y-4">
            
            {/* Main Active Image View */}
            <div className="w-full h-64 sm:h-80 bg-[#fcf9f8] rounded-2xl border border-[#e5e2e1] overflow-hidden p-4 flex items-center justify-center relative">
              <motion.img
                key={activeImage}
                initial={{ opacity: 0.6, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                src={activeImage}
                alt={localizedProd.name}
                className="w-full h-full object-contain object-center"
              />

              {localizedProd.tag && (
                <span className="absolute top-3 left-3 bg-[#006a3b] text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                  {localizedProd.tag}
                </span>
              )}
            </div>

            {/* Thumbnail Carousel */}
            {galleryImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(imgUrl)}
                    className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-[#fcf9f8] shrink-0 transition-all p-1 cursor-pointer ${
                      activeImage === imgUrl ? 'border-[#006a3b] ring-2 ring-[#006a3b]/20 scale-105' : 'border-[#e5e2e1] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumb ${idx}`} className="w-full h-full object-cover rounded-lg" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details Column */}
          <div className="flex flex-col justify-between space-y-4">
            
            <div>
              {/* Rating & Origin */}
              <div className="flex items-center justify-between mb-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{localizedProd.rating}</span>
                  <span className="text-amber-600 font-normal">({localizedProd.reviewsCount} {t('prod.reviews')})</span>
                </div>

                <span className="text-xs font-bold text-[#006a3b] bg-[#006a3b]/10 px-3 py-1 rounded-full">
                  {localizedProd.origin || '100% Organic'}
                </span>
              </div>

              {/* Title & SKU */}
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1c1b1b] mb-1">
                {localizedProd.name}
              </h1>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6f7a70] mb-4">
                <span>SKU: {localizedProd.sku}</span>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t('prod.in_stock')} ({localizedProd.stockCount})
                </span>
                {selectedProduct.brixScore && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#006a3b]">{selectedProduct.brixScore}</span>
                  </>
                )}
                {selectedProduct.harvestWindow && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{selectedProduct.harvestWindow}</span>
                  </>
                )}
              </div>

              {/* Price Display */}
              <div className="flex items-baseline gap-2 mb-4 bg-[#fcf9f8] p-3 rounded-2xl border border-[#e5e2e1]">
                <span className="text-3xl font-black text-[#006a3b]">
                  ₹{isSalad ? varietyPricePerDay : localizedProd.price}
                </span>
                <span className="text-xs font-semibold text-[#6f7a70]">
                  {isSalad ? '/ 200g bowl/day' : `/ ${t('prod.per')} ${localizedProd.unit}`}
                </span>
                {isSalad ? (
                  <span className="ml-auto text-xs font-bold text-[#006a3b] bg-emerald-100 px-2.5 py-1 rounded-full">
                    Weekly & Monthly Plans
                  </span>
                ) : (
                  <span className="ml-auto text-xs font-bold text-[#fb7800] bg-[#fb7800]/10 px-2.5 py-1 rounded-full">
                    {t('prod.tax_inclusive')}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#3f4941] leading-relaxed mb-4">
                {localizedProd.description}
              </p>

              {/* Fruit Salad Customization or Standard Quantity */}
              {isSalad ? (
                <div className="space-y-4 pt-2 border-t border-[#f0ece9]">
                  {/* 1. Variety Selection */}
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-[#1c1b1b] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#fb7800]" />
                      <span>Select Salad Variety (Approx {saladPlanCfg.weightGrams}g):</span>
                    </label>

                    <div className="grid grid-cols-1 gap-2">
                      <button
                        type="button"
                        onClick={() => setSaladVariety('fruits_only')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          saladVariety === 'fruits_only'
                            ? 'border-[#006a3b] bg-emerald-50/60 shadow-xs ring-1 ring-[#006a3b]'
                            : 'border-[#e5e2e1] bg-white hover:border-[#006a3b]/40'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-[#1c1b1b]">
                              1. {saladPlanCfg.pureTitle}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#006a3b]/10 text-[#006a3b] font-bold">
                              {saladPlanCfg.pureTag}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6f7a70]">
                            {saladPlanCfg.pureDesc}
                          </p>
                        </div>
                        <div className="text-right shrink-0 pl-2">
                          <span className="text-base font-black text-[#006a3b]">₹{saladPlanCfg.purePricePerDay}</span>
                          <span className="text-[10px] text-[#6f7a70] block">/ day</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSaladVariety('fruits_dates_almonds')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                          saladVariety === 'fruits_dates_almonds'
                            ? 'border-[#006a3b] bg-emerald-50/60 shadow-xs ring-1 ring-[#006a3b]'
                            : 'border-[#e5e2e1] bg-white hover:border-[#006a3b]/40'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-xs text-[#1c1b1b]">
                              2. {saladPlanCfg.deluxeTitle}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold">
                              {saladPlanCfg.deluxeTag}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#6f7a70]">
                            {saladPlanCfg.deluxeDesc}
                          </p>
                        </div>
                        <div className="text-right shrink-0 pl-2">
                          <span className="text-base font-black text-[#006a3b]">₹{saladPlanCfg.deluxePricePerDay}</span>
                          <span className="text-[10px] text-[#6f7a70] block">/ day</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* 2. Subscription Plan Duration */}
                  <div className="space-y-2">
                    <label className="text-xs font-extrabold text-[#1c1b1b] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#006a3b]" />
                      <span>Choose Subscription Duration ({saladPlanCfg.morningWindowLabel}):</span>
                    </label>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setSubscriptionPlan('weekly')}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                          subscriptionPlan === 'weekly'
                            ? 'border-[#006a3b] bg-[#006a3b] text-white shadow-xs'
                            : 'border-[#e5e2e1] bg-white hover:border-[#006a3b]/40 text-[#1c1b1b]'
                        }`}
                      >
                        <span className="text-xs font-black block">Weekly</span>
                        <span className="text-[10px] opacity-80 block">{saladPlanCfg.weeklyDays} Days</span>
                        <span className="text-xs font-extrabold block mt-1">
                          ₹{varietyPricePerDay * saladPlanCfg.weeklyDays}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubscriptionPlan('monthly')}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                          subscriptionPlan === 'monthly'
                            ? 'border-[#006a3b] bg-[#006a3b] text-white shadow-xs'
                            : 'border-[#e5e2e1] bg-white hover:border-[#006a3b]/40 text-[#1c1b1b]'
                        }`}
                      >
                        <span className="text-xs font-black block">Monthly</span>
                        <span className="text-[10px] opacity-80 block">{saladPlanCfg.monthlyDays} Days</span>
                        <span className="text-xs font-extrabold block mt-1">
                          ₹{varietyPricePerDay * saladPlanCfg.monthlyDays}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubscriptionPlan('single')}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                          subscriptionPlan === 'single'
                            ? 'border-[#006a3b] bg-[#006a3b] text-white shadow-xs'
                            : 'border-[#e5e2e1] bg-white hover:border-[#006a3b]/40 text-[#1c1b1b]'
                        }`}
                      >
                        <span className="text-xs font-black block">Single Bowl</span>
                        <span className="text-[10px] opacity-80 block">1 Day Trial</span>
                        <span className="text-xs font-extrabold block mt-1">
                          ₹{varietyPricePerDay}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-[#fcf9f8] p-3 rounded-2xl border border-[#e5e2e1] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#1c1b1b] block">
                        {subscriptionPlan === 'single'
                          ? '1 Day Trial Bowl'
                          : `${
                              subscriptionPlan === 'weekly'
                                ? `${saladPlanCfg.weeklyDays} Days`
                                : `${saladPlanCfg.monthlyDays} Days`
                            } Subscription`}
                      </span>
                      <span className="text-[11px] text-[#6f7a70]">
                        {saladVariety === 'fruits_only'
                          ? `Pure Fruits @ ₹${saladPlanCfg.purePricePerDay}/day`
                          : `${saladPlanCfg.deluxeTag} @ ₹${saladPlanCfg.deluxePricePerDay}/day`}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-[#6f7a70] uppercase font-bold block">Total Amount</span>
                      <span className="text-lg font-black text-[#006a3b]">₹{planTotalAmount}</span>
                    </div>
                  </div>
                </div>
              ) : (
                /* Regular Product Quantity Selector */
                <div className="space-y-2 mb-4">
                  <label className="text-xs font-bold text-[#1c1b1b] block">{t('prod.select_quantity')} ({localizedProd.unit}):</label>
                  <div className="flex items-center gap-3">
                    <div className="inline-flex items-center gap-3 bg-[#f6f3f2] p-1.5 rounded-xl border border-[#e5e2e1]">
                      <button
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-8 h-8 rounded-lg bg-white shadow-xs text-[#1c1b1b] font-bold flex items-center justify-center hover:bg-[#eae7e7] cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>

                      <span className="text-base font-extrabold text-[#1c1b1b] w-6 text-center">{quantity}</span>

                      <button
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-[#006a3b] text-white font-bold flex items-center justify-center hover:bg-[#268451] cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="text-xs font-bold text-[#3f4941]">
                      {t('prod.total')}: <strong className="text-[#006a3b] text-sm">₹{localizedProd.price * quantity}</strong>
                    </span>
                  </div>
                </div>
              )}

            </div>

            {/* Action CTA Buttons: Buy Now + Add to Cart inside Product Detail */}
            {isSalad ? (
              <div className="space-y-2.5 pt-2">
                {subscriptionPlan !== 'single' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      onClick={handleSubscribe}
                      className="w-full py-3.5 px-4 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>
                        Buy {subscriptionPlan === 'weekly' ? 'Weekly' : 'Monthly'} Plan — ₹{planTotalAmount}
                      </span>
                    </button>
                    <button
                      onClick={handleAddToCart}
                      className="w-full py-3.5 px-4 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>{t('prod.add_to_cart')} (1 Bowl — ₹{varietyPricePerDay})</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      onClick={handleBuyNow}
                      className="w-full py-3.5 px-4 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Zap className="w-4 h-4 shrink-0" />
                      <span>Buy Now (1 Bowl) — ₹{varietyPricePerDay}</span>
                    </button>
                    <button
                      onClick={handleAddToCart}
                      className="w-full py-3.5 px-4 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>{t('prod.add_to_cart')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                <button
                  onClick={handleBuyNow}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#fb7800] hover:bg-[#e06b00] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span className="tabular-nums">Buy Now ({quantity} {localizedProd.unit}) — ₹{localizedProd.price * quantity}</span>
                </button>
                <button
                  onClick={handleAddToCart}
                  className="w-full py-3.5 px-4 rounded-2xl bg-[#006a3b] hover:bg-[#268451] active:scale-98 text-white font-extrabold text-xs sm:text-sm shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span>{t('prod.add_to_cart')}</span>
                </button>
              </div>
            )}

          </div>

        </div>

        {/* Benefits Bento Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {(localizedProd.benefits || ['100% Organic', 'Naturally Sweetened', 'Direct Harvest']).map((benefit, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-[#e5e2e1] flex items-center gap-3 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-[#006a3b]/10 text-[#006a3b] flex items-center justify-center font-bold text-lg shrink-0">
                🌿
              </div>
              <div>
                <h5 className="font-bold text-xs text-[#1c1b1b]">{benefit}</h5>
                <span className="text-[10px] text-[#6f7a70]">{t('prod.certified_quality')}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Express Delivery Card */}
        <div className="bg-gradient-to-r from-[#006a3b]/10 to-emerald-50 rounded-2xl p-5 border border-[#006a3b]/20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#006a3b] text-white flex items-center justify-center shrink-0">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-[#006a3b]">{t('prod.express_guarantee')}</h4>
              <p className="text-xs text-[#3f4941]">{t('prod.express_desc')}</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('cart')}
            className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#268451]"
          >
            {t('prod.go_to_cart')}
          </button>
        </div>

        {/* Customer Product Reviews & Auto-Calculated Average Rating */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#e5e2e1] shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#f6f3f2] pb-6">
            <div>
              <h3 className="font-extrabold text-base text-[#1c1b1b] flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#006a3b]" />
                <span>Customer Reviews ({productReviews.length})</span>
              </h3>
              <p className="text-xs text-[#6f7a70] mt-0.5">
                Product rating is auto-averaged based on verified customer star feedback.
              </p>
            </div>

            <div className="flex items-center gap-3 bg-[#f6f3f2] px-4 py-2.5 rounded-2xl border border-[#e5e2e1]">
              <div className="flex items-center gap-1 text-amber-500 font-extrabold text-xl">
                <Star className="w-6 h-6 fill-amber-400 text-amber-400" />
                <span>{selectedProduct.rating}</span>
              </div>
              <div className="text-left border-l border-[#e5e2e1] pl-3">
                <span className="text-xs font-extrabold text-[#1c1b1b] block">
                  {selectedProduct.rating >= 4.5 ? 'Exceptional Quality' : 'Highly Rated'}
                </span>
                <span className="text-[10px] text-[#6f7a70]">
                  Based on {selectedProduct.reviewsCount || productReviews.length} reviews
                </span>
              </div>
            </div>
          </div>

          {/* List of Customer Reviews */}
          {productReviews.length > 0 ? (
            <div className="space-y-3">
              {productReviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-[#fcf9f8] border border-[#e5e2e1] space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#006a3b]/10 text-[#006a3b] font-bold text-xs flex items-center justify-center">
                        {rev.author.charAt(0)}
                      </div>
                      <span className="text-xs font-bold text-[#1c1b1b]">{rev.author}</span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <UserCheck className="w-3 h-3" /> Verified Buyer
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-amber-400">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-[#3f4941] leading-relaxed pt-1">
                    "{rev.comment}"
                  </p>

                  {rev.date && (
                    <span className="text-[10px] text-[#6f7a70] block text-right font-medium">
                      Reviewed on {rev.date}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center bg-[#f6f3f2] rounded-2xl border border-dashed border-[#e5e2e1]">
              <p className="text-xs font-bold text-[#6f7a70]">
                No customer reviews written yet for {selectedProduct.name}. Be the first to leave feedback!
              </p>
            </div>
          )}

          {/* Write a Product Review Form */}
          <form onSubmit={handleSubmitReview} className="bg-[#f6f3f2] p-5 rounded-2xl border border-[#e5e2e1] space-y-4 pt-4">
            <h4 className="text-xs font-extrabold text-[#1c1b1b] uppercase tracking-wider">
              Write a Review for {selectedProduct.name}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  placeholder="e.g. Alex Farmer"
                  className="w-full px-3.5 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Rating Stars *</label>
                <div className="flex items-center gap-1 bg-white p-1.5 rounded-xl border border-[#e5e2e1]">
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setNewReviewRating(starVal)}
                      className="p-1 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          starVal <= newReviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-extrabold text-[#006a3b] ml-2">
                    {newReviewRating} Star{newReviewRating > 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1c1b1b] block mb-1">Your Feedback / Review *</label>
              <textarea
                required
                rows={3}
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                placeholder="Describe product taste, sweetness, freshness, packaging..."
                className="w-full px-3.5 py-2 text-xs bg-white border border-[#e5e2e1] rounded-xl text-[#1c1b1b] font-medium focus:outline-hidden focus:border-[#006a3b]"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmittingReview}
              className="py-2.5 px-5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-xs flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Review & Auto-Update Average Rating</span>
            </button>
          </form>
        </div>

        {/* Related Orchard Picks */}
        {(() => {
          const related = products
            .filter((p) => !p.isInactive && p.id !== selectedProduct.id)
            .slice(0, 4);
          if (related.length === 0) return null;
          return (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#1c1b1b]">
                  Fresh From Neighboring Orchards
                </h3>
                <button
                  type="button"
                  onClick={() => setCurrentView('home')}
                  className="text-xs font-bold text-[#006a3b] hover:underline cursor-pointer"
                >
                  View All Produce
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {related.map((rel) => {
                  const locRel = getLocalizedProduct(rel, language);
                  return (
                    <button
                      key={`rel-${rel.id}`}
                      type="button"
                      onClick={() => navigateToProduct(rel)}
                      className="bg-white rounded-2xl border border-[#e6e3dd] hover:border-[#006a3b]/45 p-2.5 text-left transition-all hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <img
                          src={locRel.image}
                          alt={locRel.name}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/3] rounded-xl object-cover bg-[#f4f2ee] mb-2"
                        />
                        <h4 className="font-bold text-xs text-[#1c1b1b] line-clamp-1">
                          {locRel.name}
                        </h4>
                        <span className="text-[11px] text-[#6f7a70]">
                          {t('prod.per')} {locRel.unit}
                        </span>
                      </div>
                      <div className="pt-1.5 mt-1.5 border-t border-[#f0eceb] flex items-center justify-between">
                        <span className="text-xs font-black text-[#006a3b] tabular-nums">
                          ₹{locRel.price}
                        </span>
                        <span className="text-[11px] font-bold text-amber-600 inline-flex items-center gap-0.5 tabular-nums">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          {locRel.rating}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

      </div>

      {/* Sticky Bottom Bar on Mobile */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#e5e2e1] p-3.5 z-40 md:hidden shadow-2xl">
        <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
          <div className="shrink-0 pr-1">
            <span className="text-[10px] font-bold text-[#6f7a70] uppercase block">{t('prod.total_price')}</span>
            <span className="text-lg font-extrabold text-[#006a3b] tabular-nums">
              ₹{isSalad ? (subscriptionPlan === 'single' ? varietyPricePerDay : planTotalAmount) : localizedProd.price * quantity}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            className="py-3 px-3.5 rounded-xl bg-[#006a3b] hover:bg-[#268451] text-white font-extrabold text-xs shadow-sm flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>{t('prod.add_to_cart')}</span>
          </button>

          <button
            onClick={isSalad && subscriptionPlan !== 'single' ? handleSubscribe : handleBuyNow}
            className="flex-1 py-3 px-3.5 rounded-xl bg-[#fb7800] hover:bg-[#e06b00] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-4 h-4" />
            <span>{isSalad && subscriptionPlan !== 'single' ? 'Subscribe' : 'Buy Now'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};
