import React, { useEffect, useRef } from 'react';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  thickness: number;
  angle: number;
  spin: number;
  phase: number;
  color: string;
  isStreak: boolean;
}

const SPARKLE_COLORS = [
  'rgba(251, 191, 36, 0.72)',  // warm mango gold
  'rgba(245, 158, 11, 0.65)',  // citrus amber
  'rgba(16, 185, 129, 0.55)',  // vibrant orchard emerald
  'rgba(251, 120, 0, 0.52)',   // frutgo orange
  'rgba(253, 224, 71, 0.75)',  // sunlit yellow
];

export const AmbientSparklesOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    // Subtle streaks + glowing motes weighted gently toward outer margins & open areas
    const particles: SparkleParticle[] = Array.from({ length: 38 }, (_, i) => {
      const sideBias = i % 3 === 0 ? Math.random() : i % 2 === 0 ? Math.random() * 0.16 : 0.84 + Math.random() * 0.16;
      return {
        x: sideBias * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 14,
        vy: -10 - Math.random() * 18,
        length: 6 + (i % 5) * 2.5,
        thickness: 1.5 + (i % 3) * 0.6,
        angle: (Math.random() - 0.5) * Math.PI,
        spin: (Math.random() - 0.5) * 0.8,
        phase: i * 0.65,
        color: SPARKLE_COLORS[i % SPARKLE_COLORS.length],
        isStreak: i % 3 !== 0,
      };
    });

    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      const t = now * 0.001;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (!reducedMotion) {
          p.x += (p.vx + Math.sin(t + p.phase) * 5) * dt;
          p.y += p.vy * dt;
          p.angle += p.spin * dt;

          if (p.y < -24) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;
        }

        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + p.phase));
        ctx.save();
        ctx.globalAlpha = twinkle * 0.78;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        if (p.isStreak) {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.roundRect(-p.length / 2, -p.thickness / 2, p.length, p.thickness, p.thickness / 2);
          ctx.fill();
        } else {
          // Four-point soft star sparkle
          const r = p.length * 0.72;
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.9);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
};
