import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HeroAdSlideConfig } from '../../types';

export type AdSlide = HeroAdSlideConfig;

interface HeroAdWindowProps {
  activeHub: string;
  onPrimaryAction: (slide: AdSlide) => void;
  onSecondaryAction: (slide: AdSlide) => void;
}

export const HeroAdWindow: React.FC<HeroAdWindowProps> = ({
  activeHub,
  onPrimaryAction,
  onSecondaryAction,
}) => {
  const { storeConfig } = useApp();
  const slides = storeConfig.hero.slides;
  const intervalMs = Math.max(2000, Math.round((storeConfig.hero.autoRotateSeconds || 5.5) * 1000));

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeIndex = slides.length > 0 ? currentIndex % slides.length : 0;

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPaused, slides.length, intervalMs]);

  if (slides.length === 0) return null;

  const currentSlide = slides[safeIndex] || slides[0];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section
      aria-label="Featured Fresh Produce & Live Delivery Showcase"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-[#cfe3d5] bg-[#063820] group"
    >
      {/* Mobile-First Unobstructed Photo Header (< sm) + Full-Bleed Desktop Stage (sm+) */}
      <div className="relative h-[230px] sm:h-[480px] lg:h-[54vh] sm:min-h-[430px] sm:max-h-[580px] w-full overflow-hidden">
        {/* Live Slow-Zoom Bright Sunlit Photography — Zero Square Boxes Blocking View */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0.45, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.4 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full"
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.imageAlt || currentSlide.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-[1.08] contrast-[1.04] saturate-[1.1]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Bottom Feather Only — Leaves 100% of Faces, Crates & Fruit Bowls Unobstructed */}
        <div
          className="hidden sm:block absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#032414]/80 via-[#032414]/25 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="sm:hidden absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#063820] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Live Hub Strip */}
        <div className="relative z-10 flex items-center justify-between gap-2 p-3 sm:p-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 text-[#006a3b] shadow-md text-[11px] sm:text-xs font-extrabold whitespace-nowrap">
            <Truck className="w-3.5 h-3.5 text-[#fb7800]" />
            <span>{activeHub}</span>
            <span className="text-[#cbd5e1]" aria-hidden="true">|</span>
            <span className="text-[#1c1b1b] tabular-nums">{storeConfig.hero.zoneLabel}</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#fb7800] text-white shadow-md text-[11px] sm:text-xs font-extrabold whitespace-nowrap tabular-nums">
            <Clock className="w-3.5 h-3.5" />
            <span>{currentSlide.pillMetric}</span>
          </div>
        </div>

        {/* Desktop Open Floating Typography (ZERO Box Covering Photo!) */}
        <div className="hidden sm:flex absolute inset-x-0 bottom-16 z-10 px-8 lg:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={`desktop-${currentSlide.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="max-w-2xl space-y-2.5"
            >
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-400 text-[#1c1b1b] text-[11px] font-black uppercase tracking-wider shadow-md">
                <span>{currentSlide.badge}</span>
              </div>

              <h1
                className="font-display text-3xl lg:text-[46px] font-bold text-white tracking-tight leading-[1.08] [text-shadow:_0_2px_18px_rgba(0,0,0,0.9),_0_1px_4px_rgba(0,0,0,0.8)]"
                style={{ textWrap: 'balance' }}
              >
                {currentSlide.title}{' '}
                <span className="text-amber-300 italic">{currentSlide.highlight}</span>
              </h1>

              <p className="text-sm lg:text-base text-white/95 font-medium leading-relaxed max-w-xl [text-shadow:_0_2px_12px_rgba(0,0,0,0.9)]">
                {currentSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onPrimaryAction(currentSlide)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#fb7800] hover:bg-[#e56d00] text-white font-black text-sm shadow-xl transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <Zap className="w-4 h-4" />
                  <span>{currentSlide.ctaText}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSecondaryAction(currentSlide)}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-white hover:bg-emerald-50 text-[#005530] font-extrabold text-sm shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
                >
                  <span>{currentSlide.secondaryText}</span>
                  <ChevronRight className="w-4 h-4 text-[#fb7800]" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Desktop Bottom Thumbnail & Arrow Navigation */}
        <div className="hidden sm:flex absolute inset-x-0 bottom-4 z-10 px-8 lg:px-10 items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {slides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View promotion ${idx + 1}: ${slide.highlight}`}
                  className={`flex items-center gap-2 rounded-xl p-1 pr-3 transition-all cursor-pointer border ${
                    active
                      ? 'bg-white text-[#006a3b] border-white shadow-lg scale-[1.03]'
                      : 'bg-white/90 text-[#1c1b1b] border-white/80 hover:bg-white shadow-sm'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-10 h-7 rounded-lg object-cover shrink-0 brightness-105"
                  />
                  <span className="hidden md:inline text-[11px] font-extrabold whitespace-nowrap">
                    {slide.highlight}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/92 text-[11px] font-bold text-[#05351e] shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-[#006a3b]" />
              <span>{storeConfig.hero.trustBadgeLeft}</span>
              <MapPin className="w-3.5 h-3.5 text-[#fb7800] ml-1" />
              <span>{storeConfig.hero.trustBadgeRight}</span>
            </div>

            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous advertisement"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1c1b1b] flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-90"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next advertisement"
              className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#1c1b1b] flex items-center justify-center shadow-md cursor-pointer transition-transform active:scale-90"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Open Copy & Controls Below the Unobstructed Photo (NEVER Covers the Image!) */}
      <div className="sm:hidden bg-gradient-to-b from-[#063820] to-[#042817] px-4 pt-1 pb-4 space-y-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={`mobile-${currentSlide.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className="space-y-2"
          >
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-400 text-[#1c1b1b] text-[10px] font-black uppercase tracking-wider">
              <span>{currentSlide.badge}</span>
            </div>

            <h1
              className="font-display text-2xl font-bold text-white tracking-tight leading-snug"
              style={{ textWrap: 'balance' }}
            >
              {currentSlide.title}{' '}
              <span className="text-amber-300 italic">{currentSlide.highlight}</span>
            </h1>

            <p className="text-xs text-emerald-50 font-medium leading-relaxed">
              {currentSlide.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onPrimaryAction(currentSlide)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#fb7800] hover:bg-[#e56d00] text-white font-black text-xs shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>{currentSlide.ctaText}</span>
              </button>

              <button
                type="button"
                onClick={() => onSecondaryAction(currentSlide)}
                className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-white text-[#005530] font-extrabold text-xs shadow-sm cursor-pointer whitespace-nowrap"
              >
                <span>{currentSlide.secondaryText}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#fb7800]" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Thumbnail Switcher & Arrows */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/15">
          <div className="flex items-center gap-1.5">
            {slides.map((slide, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={`m-thumb-${slide.id}`}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View promotion ${idx + 1}: ${slide.highlight}`}
                  className={`rounded-lg p-0.5 transition-all cursor-pointer border ${
                    active
                      ? 'bg-white border-white shadow-sm scale-105'
                      : 'bg-white/25 border-white/25 opacity-75'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-9 h-6 rounded object-cover"
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous advertisement"
              className="w-7 h-7 rounded-full bg-white text-[#1c1b1b] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next advertisement"
              className="w-7 h-7 rounded-full bg-white text-[#1c1b1b] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
