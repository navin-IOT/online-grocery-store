import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getLocalizedProduct } from '../../data/translations';
import { HeroAdWindow, AdSlide } from '../common/HeroAdWindow';
import { OrchardScene3D, OrchardMilestone } from '../three/OrchardScene3D';
import {
  Star,
  Heart,
  ChevronRight,
  ChevronLeft,
  SlidersHorizontal,
  Truck,
  Zap,
  Leaf,
  Calendar,
  Clock,
  ArrowUpDown,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { motion } from 'motion/react';

type FilterMode = 'All' | 'Top Rated' | 'Best Seller' | 'Under ₹200' | 'Saved';
type SortMode = 'featured' | 'price_asc' | 'price_desc' | 'rating_desc';

export const HomeScreen: React.FC = () => {
  const {
    products,
    buyNow,
    favorites,
    toggleFavorite,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    navigateToProduct,
    currentLocation,
    t,
    language,
    storeConfig,
    dataLoading,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<FilterMode>('All');
  const [sortMode, setSortMode] = useState<SortMode>('featured');


  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const filterScrollRef = useRef<HTMLDivElement>(null);
  const catalogSectionRef = useRef<HTMLDivElement>(null);

  const scrollContainer = (ref: React.RefObject<HTMLDivElement | null>, direction: 'left' | 'right') => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -220 : 220;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const openProductByIdOrScroll = (productId?: string, category?: string) => {
    if (productId) {
      const found = products.find((p) => p.id === productId && !p.isInactive);
      if (found) {
        navigateToProduct(found);
        return;
      }
    }
    if (category) {
      setSelectedCategory(category);
    }
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAdPrimary = (slide: AdSlide) => {
    if (slide.id === 'ad-doorstep-delivery' && !slide.targetProductId) {
      catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    openProductByIdOrScroll(slide.targetProductId, slide.targetCategory);
  };

  const handleAdSecondary = (slide: AdSlide) => {
    if (slide.id === 'ad-doorstep-delivery' || slide.id === 'ad-salad-subscription') {
      openProductByIdOrScroll('prod-special-fruit-salad');
      return;
    }
    setSelectedCategory('All');
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleMilestoneAction = (milestone: OrchardMilestone) => {
    openProductByIdOrScroll(milestone.targetProductId, milestone.targetCategory);
  };

  const presetCategories = storeConfig.homeSections.categoryLabels.map((cat) => ({
    name: cat.key,
    label: cat.label,
    icon: cat.icon,
  }));

  const presetNames = new Set(presetCategories.map((c) => c.name));
  const customCategories = Array.from(
    new Set(products.map((p) => p.category).filter((cat) => cat && !presetNames.has(cat)))
  ).map((catName) => ({
    name: catName,
    label: catName,
    icon: '🍃',
  }));

  const categories = [...presetCategories, ...customCategories];

  const handleToggleFavorite = (productId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    toggleFavorite(productId);
  };

  const filteredProducts = useMemo(() => {
    const base = products
      .filter((p) => !p.isInactive)
      .filter((p) => {
        const loc = getLocalizedProduct(p, language);
        const matchesSearch =
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.origin && p.origin.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;

        let matchesFilter = true;
        if (activeFilter === 'Top Rated') matchesFilter = p.rating >= 4.7;
        if (activeFilter === 'Best Seller') matchesFilter = p.tag === 'BEST SELLER';
        if (activeFilter === 'Under ₹200') matchesFilter = p.price <= 200;
        if (activeFilter === 'Saved') matchesFilter = favorites.includes(p.id);

        return matchesSearch && matchesCategory && matchesFilter;
      });

    if (sortMode === 'price_asc') {
      return [...base].sort((a, b) => a.price - b.price);
    }
    if (sortMode === 'price_desc') {
      return [...base].sort((a, b) => b.price - a.price);
    }
    if (sortMode === 'rating_desc') {
      return [...base].sort((a, b) => b.rating - a.rating);
    }
    return base;
  }, [products, language, searchQuery, selectedCategory, activeFilter, favorites, sortMode]);

  const saladProduct = products.find((p) => p.id === 'prod-special-fruit-salad');

  const marqueeItems =
    storeConfig.ticker.items.length > 0
      ? storeConfig.ticker.items
      : [`Express Dispatch Within ${storeConfig.schedules.maxRadiusLabel} of ${currentLocation}`];

  const trustIcons = [Truck, Leaf, ShieldCheck];

  return (
    <div className="relative min-h-[100dvh] pb-20 md:pb-8 bg-[#faf9f6] overflow-x-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3 sm:pt-5 space-y-6 sm:space-y-8">
        {/* 1. Top Campaign Showcase */}
        <HeroAdWindow
          activeHub={currentLocation}
          onPrimaryAction={handleAdPrimary}
          onSecondaryAction={handleAdSecondary}
        />

        {/* 2. Slim Harvest Notice Strip */}
        {storeConfig.ticker.enabled && marqueeItems.length > 0 && (
          <div className="rounded-xl bg-[#006a3b] text-white overflow-hidden py-2 border border-[#055832]">
            <div className="animate-frutgo-marquee items-center gap-8 text-xs font-semibold whitespace-nowrap">
              {[...marqueeItems, ...marqueeItems].map((msg, i) => (
                <span key={i} className="inline-flex items-center gap-3 px-2">
                  <span>{msg}</span>
                  <span className="text-amber-300" aria-hidden="true">·</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 3. Daily 200g Fruit Salad Subscription Spotlight */}
        {saladProduct && (
          <section
            aria-label="Daily 200g Fruit Salad Plan"
            className="rounded-2xl sm:rounded-3xl bg-white border border-[#e6e3dd] hover:border-[#006a3b]/40 transition-colors p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs"
          >
            <div className="flex items-center gap-4">
              <img
                src={storeConfig.saladPlan.bannerImage || saladProduct.image}
                alt={storeConfig.saladPlan.bannerTitle}
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#e6e3dd] shrink-0"
              />
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#6f7a70]">
                  <span className="inline-flex items-center gap-1 text-[#fb7800]">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{storeConfig.saladPlan.bannerBadge}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 text-[#006a3b]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{storeConfig.saladPlan.morningWindowLabel}</span>
                  </span>
                </div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#1c1b1b] leading-snug">
                  {storeConfig.saladPlan.bannerTitle}
                </h2>
                <p className="text-xs text-[#3f4941]">
                  Pure Fruit Bowl{' '}
                  <strong className="text-[#006a3b] tabular-nums">
                    ₹{storeConfig.saladPlan.purePricePerDay}/day
                  </strong>{' '}
                  · {storeConfig.saladPlan.deluxeTag}{' '}
                  <strong className="text-[#006a3b] tabular-nums">
                    ₹{storeConfig.saladPlan.deluxePricePerDay}/day
                  </strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigateToProduct(saladProduct)}
              className="px-5 py-2.5 rounded-xl bg-[#006a3b] hover:bg-[#005530] text-white text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors inline-flex items-center gap-1.5"
            >
              <span>{storeConfig.saladPlan.bannerCta}</span>
              <ChevronRight className="w-4 h-4 text-amber-300" />
            </button>
          </section>
        )}

        {/* 4. Interactive Categories & Filter Controls */}
        <section ref={catalogSectionRef} className="space-y-4">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#e6e3dd] shadow-2xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-extrabold text-[#006a3b] uppercase tracking-wider flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-[#006a3b]" />
                <span>{storeConfig.homeSections.categoriesTitle}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs font-medium text-[#6f7a70]">
                  {storeConfig.schedules.storeHours} · {storeConfig.schedules.expressEtaLabel}
                </span>
                {selectedCategory !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="text-xs text-[#fb7800] hover:underline font-bold cursor-pointer whitespace-nowrap"
                  >
                    Reset Category
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex items-center w-full">
              <button
                type="button"
                onClick={() => scrollContainer(categoryScrollRef, 'left')}
                className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-[#e6e3dd] text-[#3f4941] hover:bg-[#f4f2ee] shrink-0 z-10 mr-1.5 cursor-pointer"
                title="Scroll Left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div
                ref={categoryScrollRef}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth w-full py-0.5 touch-pan-x"
              >
                {categories.map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors cursor-pointer border ${
                      selectedCategory === cat.name
                        ? 'bg-[#006a3b] text-white border-[#006a3b]'
                        : 'bg-[#f4f2ee] text-[#3f4941] border-transparent hover:bg-[#e8f3ec] hover:text-[#006a3b]'
                    }`}
                  >
                    <span className="text-sm leading-none">{cat.icon}</span>
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => scrollContainer(categoryScrollRef, 'right')}
                className="hidden sm:flex items-center justify-center w-7 h-7 rounded-full bg-white shadow-sm border border-[#e6e3dd] text-[#3f4941] hover:bg-[#f4f2ee] shrink-0 z-10 ml-1.5 cursor-pointer"
                title="Scroll Right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter & Sort Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="relative flex items-center flex-1 overflow-hidden">
              <div
                ref={filterScrollRef}
                className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth w-full py-0.5 touch-pan-x"
              >
                <span className="text-xs font-bold text-[#6f7a70] flex items-center gap-1 shrink-0 pr-0.5 select-none">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#006a3b]" />
                  <span>{t('home.filter_label')}</span>
                </span>

                {(
                  [
                    { key: 'All', label: t('home.filter_all') },
                    { key: 'Top Rated', label: t('home.filter_top_rated') },
                    { key: 'Best Seller', label: t('home.filter_best_seller') },
                    { key: 'Under ₹200', label: t('home.filter_under_200') },
                    { key: 'Saved', label: `Saved (${favorites.length})` },
                  ] as const
                ).map((fItem) => (
                  <button
                    key={fItem.key}
                    type="button"
                    onClick={() => setActiveFilter(fItem.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-colors cursor-pointer border ${
                      activeFilter === fItem.key
                        ? 'bg-[#fb7800] text-white border-[#fb7800]'
                        : 'bg-white border-[#e6e3dd] text-[#3f4941] hover:bg-[#f4f2ee]'
                    }`}
                  >
                    <span>{fItem.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between md:justify-end gap-3 shrink-0">
              <div className="inline-flex items-center gap-1.5 bg-white border border-[#e6e3dd] rounded-lg px-2.5 py-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-[#006a3b] shrink-0" />
                <label htmlFor="catalog-sort" className="sr-only">
                  Sort products
                </label>
                <select
                  id="catalog-sort"
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                  className="text-xs font-bold text-[#1c1b1b] bg-transparent outline-hidden cursor-pointer"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating_desc">Top Rated</option>
                </select>
              </div>

              <div className="text-xs text-[#6f7a70] font-semibold tabular-nums whitespace-nowrap">
                {t('home.showing')} <strong className="text-[#1c1b1b]">{filteredProducts.length}</strong> {t('home.items')}
              </div>
            </div>
          </div>

          {/* 5. Orchard Produce Grid */}
          <div className="flex items-end justify-between gap-2 pt-1">
            <div>
              <span className="text-[11px] font-bold text-[#006a3b] uppercase tracking-wider block">
                {storeConfig.homeSections.catalogKicker}
              </span>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1c1b1b] tracking-tight">
                {selectedCategory === 'All'
                  ? storeConfig.homeSections.catalogHeading
                  : `${selectedCategory} Harvest`}
              </h3>
            </div>
            <span className="text-xs font-medium text-[#6f7a70] tabular-nums hidden sm:inline">
              {filteredProducts.length} fresh {filteredProducts.length === 1 ? 'variety' : 'varieties'} ready
            </span>
          </div>

          {dataLoading && products.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-[#e6e3dd] my-6 max-w-md mx-auto space-y-3">
              <Loader2 className="w-8 h-8 text-[#006a3b] animate-spin mx-auto" />
              <h3 className="text-base font-bold text-[#1c1b1b]">Loading fresh produce...</h3>
              <p className="text-xs text-[#6f7a70]">Fetching catalog items from Supabase.</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center border border-[#e6e3dd] my-6 max-w-md mx-auto space-y-3">
              <div className="text-4xl">🧺</div>
              <h3 className="text-base font-bold text-[#1c1b1b]">{t('home.no_fruits')}</h3>
              <p className="text-xs text-[#6f7a70]">{t('home.no_fruits_desc')}</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
                className="px-4 py-2 rounded-xl bg-[#006a3b] text-white text-xs font-bold hover:bg-[#005530] cursor-pointer"
              >
                {t('home.clear_filters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {filteredProducts.map((product) => {
                const locProd = getLocalizedProduct(product, language);
                const isFav = favorites.includes(product.id);

                return (
                  <motion.article
                    key={product.id}
                    layout
                    onClick={() => navigateToProduct(product)}
                    className="group bg-white rounded-2xl border border-[#e6e3dd] hover:border-[#006a3b]/45 product-card-shadow hover:-translate-y-0.5 transition-all duration-200 p-3 flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      {/* Uniform 4:3 Product Photography */}
                      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-[#f4f2ee] mb-3">
                        <img
                          src={locProd.image}
                          alt={locProd.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />

                        {locProd.tag && (
                          <span
                            className={`absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider shadow-2xs ${
                              product.tag === 'BEST SELLER'
                                ? 'bg-[#fb7800] text-white'
                                : product.tag === 'Seasonal Deal'
                                ? 'bg-rose-600 text-white'
                                : 'bg-[#006a3b] text-white'
                            }`}
                          >
                            {locProd.tag}
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => handleToggleFavorite(product.id, e)}
                          className={`absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-xs transition-colors cursor-pointer ${
                            isFav
                              ? 'bg-white text-rose-500'
                              : 'bg-white/90 text-[#6f7a70] hover:text-rose-500'
                          }`}
                          aria-label={isFav ? 'Remove from wishlist' : 'Save to wishlist'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                        </button>
                      </div>

                      {/* Clean Unboxed Metadata */}
                      <div className="flex items-center gap-1.5 text-[11px] text-[#6f7a70] mb-1 truncate">
                        <span className="font-semibold text-[#006a3b] truncate">
                          {locProd.origin || locProd.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 font-bold text-[#1c1b1b] tabular-nums shrink-0">
                          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{locProd.rating}</span>
                        </span>
                      </div>

                      {/* Product Title & Unit */}
                      <h4 className="font-bold text-sm sm:text-[15px] text-[#1c1b1b] group-hover:text-[#006a3b] transition-colors leading-snug line-clamp-2 mb-0.5">
                        {locProd.name}
                      </h4>
                      <span className="text-[11px] text-[#6f7a70] font-medium block mb-3">
                        {t('prod.per')} {locProd.unit}
                        {product.brixScore ? ` · ${product.brixScore}` : ''}
                      </span>
                    </div>

                    {/* Price & Direct Buy Button */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#f0eceb] gap-2">
                      <div className="font-extrabold text-base text-[#006a3b] whitespace-nowrap tabular-nums">
                        ₹{locProd.price}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          buyNow(product, 1);
                        }}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#fb7800] hover:bg-[#e06b00] text-white text-xs font-extrabold transition-colors cursor-pointer active:scale-95 whitespace-nowrap shrink-0 shadow-xs"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Buy</span>
                      </button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* 6. Sunlit Orchard Journey */}
        <OrchardScene3D
          onSelectMilestoneAction={handleMilestoneAction}
        />

        {/* 7. Trust & Freshness Guarantees */}
        <section className="bg-white rounded-2xl sm:rounded-3xl border border-[#e6e3dd] p-6 grid grid-cols-1 md:grid-cols-3 gap-6 shadow-2xs">
          {storeConfig.homeSections.trustSignals.map((signal, idx) => {
            const Icon = trustIcons[idx % trustIcons.length];
            const iconBoxClass =
              idx === 1
                ? 'bg-[#fb7800]/10 text-[#fb7800]'
                : 'bg-[#006a3b]/10 text-[#006a3b]';
            return (
              <div key={signal.id} className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl ${iconBoxClass} flex items-center justify-center shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-bold text-xs sm:text-sm text-[#1c1b1b]">{signal.title}</h5>
                  <p className="text-xs text-[#6f7a70] leading-relaxed">{signal.description}</p>
                </div>
              </div>
            );
          })}
        </section>
      </div>
    </div>
  );
};
