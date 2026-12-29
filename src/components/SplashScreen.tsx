import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export const SplashScreen: React.FC = () => {
  const { setCurrentView, storeConfig } = useApp();
  const [progress, setProgress] = useState(0);
  const { splash, brand } = storeConfig;

  useEffect(() => {
    const start = performance.now();
    const duration = Math.max(1200, Math.min(8000, splash.durationMs || 2600));
    let rafId = 0;

    const tick = () => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const timer = window.setTimeout(() => {
      setCurrentView('home');
    }, duration);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [setCurrentView, splash.durationMs]);

  const handleEnterNow = () => {
    setCurrentView('home');
  };

  return (
    <div
      onClick={handleEnterNow}
      className="fixed inset-0 z-50 overflow-hidden bg-[#061c10] flex flex-col justify-between p-6 sm:p-10 select-none cursor-pointer"
    >
      {/* Full-Bleed Crisp Orchard Photography */}
      <motion.div
        initial={{ scale: 1.07, opacity: 0.75 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2.6, ease: 'easeOut' }}
        className="absolute inset-0 pointer-events-none"
      >
        <img
          src={splash.backgroundImage}
          alt="Fresh morning orchard harvest"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Balanced Deep Emerald Scrim for Rich Contrast */}
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#04140b]/70 via-[#051a0f]/68 to-[#04140b]/92"
        aria-hidden="true"
      />

      {/* Top Skip Action */}
      <div className="relative z-10 flex items-center justify-end max-w-5xl w-full mx-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEnterNow();
          }}
          className="text-xs font-bold text-white/85 hover:text-white transition-colors cursor-pointer"
        >
          {splash.skipText}
        </button>
      </div>

      {/* Centered Logo & Editorial Headline */}
      <div className="relative z-10 flex flex-col items-center text-center my-auto max-w-xl mx-auto space-y-6">
        <motion.div
          initial={{ scale: 0.86, opacity: 0, y: 14 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="w-36 h-36 sm:w-44 sm:h-44 rounded-[36px] sm:rounded-[44px] bg-white p-2.5 shadow-[0_24px_64px_rgba(0,0,0,0.48)] ring-4 ring-white/25 overflow-hidden"
        >
          <img
            src={splash.logoImage || brand.logoImage}
            alt={brand.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover rounded-[28px] sm:rounded-[34px]"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.55 }}
          className="space-y-3"
        >
          <h1
            className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            {splash.headlinePrefix}{' '}
            <span className="text-amber-300 italic">{splash.headlineHighlight}</span>
          </h1>

          <p className="text-xs sm:text-base text-emerald-50/90 font-medium leading-relaxed max-w-md mx-auto">
            {splash.subtitle}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.45 }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleEnterNow();
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#fb7800] hover:bg-[#e56d00] text-white text-sm font-extrabold shadow-xl transition-transform active:scale-95 cursor-pointer"
          >
            <span>{splash.ctaText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>

      {/* Minimal Bottom Progress Bar */}
      <div className="relative z-10 max-w-md w-full mx-auto space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-emerald-100/80 tabular-nums">
          <span>{splash.loadingText}</span>
          <span>{progress}%</span>
        </div>
        <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#fb7800] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};
