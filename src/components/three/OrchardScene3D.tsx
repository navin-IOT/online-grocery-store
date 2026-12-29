import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { orchardAudio } from '../../utils/proceduralAudio';
import { useApp } from '../../context/AppContext';
import { OrchardStageConfig } from '../../types';
import { ChevronRight, Sparkles, Sun } from 'lucide-react';

export type OrchardMilestone = OrchardStageConfig;

interface OrchardScene3DProps {
  onSelectMilestoneAction: (milestone: OrchardMilestone) => void;
  onMilestoneInspect?: (index: number) => void;
}

export const OrchardScene3D: React.FC<OrchardScene3DProps> = ({
  onSelectMilestoneAction,
  onMilestoneInspect,
}) => {
  const { storeConfig } = useApp();
  const milestones = storeConfig.orchardJourney.stages;
  const intervalMs = Math.max(2500, Math.round((storeConfig.orchardJourney.autoRotateSeconds || 6) * 1000));

  const sectionRef = useRef<HTMLDivElement>(null);
  const shimmerCanvasRef = useRef<HTMLCanvasElement>(null);

  const [activeMilestone, setActiveMilestone] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const safeActiveIndex = milestones.length > 0 ? activeMilestone % milestones.length : 0;

  useEffect(() => {
    if (milestones.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveMilestone((prev) => (prev + 1) % milestones.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [milestones.length, intervalMs]);

  useEffect(() => {
    onMilestoneInspect?.(safeActiveIndex);
  }, [safeActiveIndex]);

  // Lively sunlit golden sparkles & shimmering streaks across the orchard scene
  useEffect(() => {
    const canvas = shimmerCanvasRef.current;
    const container = sectionRef.current;
    if (!canvas || !container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 380;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!container || !canvas) return;
      width = Math.max(container.clientWidth, 300);
      height = Math.max(container.clientHeight, 260);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 97) % 100) / 100,
      y: ((i * 53) % 100) / 100,
      r: 1.8 + (i % 4) * 0.9,
      speedY: 0.015 + (i % 5) * 0.006,
      phase: i * 0.7,
    }));

    let rafId = 0;
    let last = performance.now();

    const renderMotes = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const t = now * 0.001;
      const audioBoost = reducedMotion ? 0 : orchardAudio.getLevel(dt);

      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!reducedMotion) {
          m.y -= m.speedY * dt;
          if (m.y < -0.05) m.y = 1.05;
        }
        const px = m.x * width + Math.sin(t * 0.85 + m.phase) * 14;
        const py = m.y * height;
        const radius = m.r * (1 + audioBoost * 0.8);
        const alpha = 0.28 + 0.36 * (0.5 + 0.5 * Math.sin(t * 1.9 + m.phase));

        const grad = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.6);
        grad.addColorStop(0, `rgba(255, 250, 200, ${Math.min(0.95, alpha + audioBoost * 0.3)})`);
        grad.addColorStop(0.45, `rgba(253, 224, 71, ${alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, radius * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(renderMotes);
      }
    };

    rafId = requestAnimationFrame(renderMotes);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      orchardAudio.setEnabled(false);
    };
  }, []);

  const handleSelectStage = (idx: number) => {
    setActiveMilestone(idx);
    orchardAudio.playChime('gate');
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 12;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 8;
    setParallax({ x: -nx, y: -ny });
  };

  if (milestones.length === 0) return null;

  const currentMilestone = milestones[safeActiveIndex] || milestones[0];

  return (
    <motion.section
      ref={sectionRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      aria-label="Sunlit Harvest Journey Showcase"
      className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-[#cfe3d5] bg-[#063820] shadow-xl"
    >
      {/* Photo Stage: 100% Unobstructed on Mobile & Desktop — Zero Square Box Blocking the Image */}
      <div className="relative h-[220px] sm:h-[410px] lg:h-[440px] w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMilestone.id}
            initial={{ opacity: 0.5, scale: 1.07 }}
            animate={{
              opacity: 1,
              scale: 1.02,
              x: parallax.x,
              y: parallax.y,
            }}
            exit={{ opacity: 0.5 }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 0.9 },
              x: { duration: 0.25 },
              y: { duration: 0.25 },
            }}
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <img
              src={currentMilestone.image}
              alt={currentMilestone.imageAlt || currentMilestone.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center brightness-[1.12] contrast-[1.03] saturate-[1.15]"
            />
          </motion.div>
        </AnimatePresence>

        {/* Subtle Bottom Feather Only — Entire Center & Top Stay Bright */}
        <div
          className="hidden sm:block absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-[#032414]/82 via-[#032414]/25 to-transparent pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="sm:hidden absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#063820] to-transparent pointer-events-none"
          aria-hidden="true"
        />

        {/* Sunlit Sparkle Motes Canvas */}
        <canvas
          ref={shimmerCanvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />

        {/* Top Row: Clean Step Selectors */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full bg-white/95 p-1 rounded-xl shadow-md border border-white">
            {milestones.map((stage, idx) => {
              const isActive = idx === safeActiveIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#fb7800] text-white shadow-sm'
                      : 'text-[#133824] hover:bg-emerald-50 hover:text-[#006a3b]'
                  }`}
                >
                  <span className="tabular-nums opacity-85">{stage.step}</span>
                  <span>{stage.title.split(' ').slice(0, 2).join(' ')}</span>
                </button>
              );
            })}
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/95 border border-white text-[#006a3b] text-xs font-extrabold shadow-md whitespace-nowrap shrink-0">
            <Sun className="w-3.5 h-3.5 text-[#fb7800]" />
            <span>{storeConfig.orchardJourney.showcaseBadge}</span>
          </span>
        </div>

        {/* Desktop Unboxed Foreground Typography + Visual Stage Cards */}
        <div className="hidden sm:grid absolute inset-x-0 bottom-5 z-10 px-6 lg:px-8 grid-cols-1 lg:grid-cols-12 gap-4 items-end">
          <div className="lg:col-span-6 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-yellow-300 [text-shadow:_0_2px_10px_rgba(0,0,0,0.85)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span className="tabular-nums">HARVEST STEP {currentMilestone.step} / {String(milestones.length).padStart(2, '0')}</span>
            </span>

            <h2
              className="text-3xl lg:text-4xl font-black tracking-tight leading-tight text-white [text-shadow:_0_2px_18px_rgba(0,0,0,0.92),_0_1px_4px_rgba(0,0,0,0.8)]"
              style={{ textWrap: 'balance' }}
            >
              {currentMilestone.title}
            </h2>

            <p className="text-sm lg:text-base font-semibold leading-relaxed text-white max-w-lg [text-shadow:_0_2px_12px_rgba(0,0,0,0.92)]">
              {currentMilestone.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  orchardAudio.playChime('select');
                  onSelectMilestoneAction(currentMilestone);
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#fb7800] hover:bg-[#e86e00] text-white font-black text-sm shadow-xl transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer whitespace-nowrap shrink-0 group"
              >
                <span>{currentMilestone.ctaLabel}</span>
                <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectStage((safeActiveIndex + 1) % milestones.length)}
                className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-[#05351e] font-extrabold text-sm shadow-lg transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Next Step</span>
                <ChevronRight className="w-3.5 h-3.5 text-[#fb7800]" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-end">
            <div className="w-full lg:max-w-md grid grid-cols-4 lg:grid-cols-2 gap-2">
              {milestones.map((stage, idx) => {
                const active = idx === safeActiveIndex;
                return (
                  <button
                    key={`preview-${stage.id}`}
                    type="button"
                    onClick={() => handleSelectStage(idx)}
                    className={`rounded-xl border text-left transition-all cursor-pointer p-1.5 flex items-center gap-2.5 ${
                      active
                        ? 'bg-white border-white shadow-lg ring-2 ring-[#fb7800] -translate-y-0.5'
                        : 'bg-white/90 hover:bg-white border-white/80 shadow-md'
                    }`}
                  >
                    <img
                      src={stage.image}
                      alt={stage.title}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-lg object-cover shrink-0 brightness-105"
                    />
                    <div className="min-w-0">
                      <span
                        className={`text-[10px] font-black block tabular-nums ${
                          active ? 'text-[#fb7800]' : 'text-[#006a3b]'
                        }`}
                      >
                        STEP {stage.step}
                      </span>
                      <span className="text-[11px] font-extrabold text-[#1c1b1b] truncate block">
                        {stage.title.split(' ').slice(0, 2).join(' ')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Open Copy Below Photo (Zero Box Blocking the Image) */}
      <div className="sm:hidden bg-gradient-to-b from-[#063820] to-[#042817] px-4 pt-1 pb-4 space-y-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-yellow-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span className="tabular-nums">HARVEST STEP {currentMilestone.step} / {String(milestones.length).padStart(2, '0')}</span>
        </span>

        <h2
          className="text-xl font-black tracking-tight leading-snug text-white"
          style={{ textWrap: 'balance' }}
        >
          {currentMilestone.title}
        </h2>

        <p className="text-xs font-medium leading-relaxed text-emerald-50">
          {currentMilestone.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              orchardAudio.playChime('select');
              onSelectMilestoneAction(currentMilestone);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#fb7800] hover:bg-[#e86e00] text-white font-black text-xs shadow-md active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>{currentMilestone.ctaLabel}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => handleSelectStage((safeActiveIndex + 1) % milestones.length)}
            className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-white text-[#05351e] font-extrabold text-xs shadow-sm cursor-pointer whitespace-nowrap"
          >
            <span>Next Step</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#fb7800]" />
          </button>
        </div>
      </div>
    </motion.section>
  );
};
