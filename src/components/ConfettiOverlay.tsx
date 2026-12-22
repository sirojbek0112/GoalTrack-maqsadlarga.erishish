import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import type { Goal } from '../types/goal';

interface ConfettiOverlayProps {
  goal: Goal | null;
  completedGoalsCount?: number;
  onClose: () => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  opacity: number;
  shape: 'rect' | 'circle';
}

const PALETTE = ['#A855F7', '#7C3AED', '#3B82F6', '#06B6D4', '#10B981', '#FACC15', '#F43F5E'];

export function ConfettiOverlay({ goal, completedGoalsCount = 1, onClose }: ConfettiOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!goal) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = Array.from({ length: 130 }, () => {
      const fromLeft = Math.random() < 0.5;
      return {
        x: fromLeft ? canvas.width * (0.15 + Math.random() * 0.25) : canvas.width * (0.6 + Math.random() * 0.25),
        y: canvas.height * (0.25 + Math.random() * 0.2),
        vx: (Math.random() - 0.5) * 11 + (fromLeft ? 3 : -3),
        vy: -Math.random() * 11 - 5,
        size: 5 + Math.random() * 6,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.22,
        opacity: 1,
        shape: Math.random() < 0.65 ? 'rect' : 'circle',
      };
    });

    let rafId = 0;
    const start = performance.now();
    const duration = 3800;

    const frame = (now: number) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.vy += 0.26;
        p.vx *= 0.99;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.opacity = Math.max(0, 1 - Math.max(0, elapsed - 2000) / 1800);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [goal]);

  useEffect(() => {
    if (!goal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goal, onClose]);

  if (!goal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#070514]/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      onClick={onClose}
    >
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-10"
        aria-hidden="true"
      />
      <div
        className="relative z-20 w-full max-w-sm overflow-hidden rounded-3xl border border-violet-400/35 bg-gradient-to-b from-[#20164E] via-[#17113A] to-[#120E2D] shadow-[0_24px_80px_-16px_rgba(124,58,237,0.65)] px-7 py-8 text-center animate-badge-pop"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Inner glowing confetti accents */}
        <div
          className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-56 h-40 rounded-full bg-amber-400/20 blur-3xl"
          aria-hidden="true"
        />
        <span className="pointer-events-none absolute top-8 left-7 w-2.5 h-1.5 rotate-45 rounded-sm bg-amber-400 opacity-80" aria-hidden="true" />
        <span className="pointer-events-none absolute top-14 right-9 w-2 h-2 rotate-12 rounded-sm bg-fuchsia-400 opacity-80" aria-hidden="true" />
        <span className="pointer-events-none absolute top-28 left-5 w-1.5 h-3 -rotate-12 rounded-sm bg-cyan-400 opacity-75" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-24 right-7 w-2.5 h-1.5 rotate-45 rounded-sm bg-emerald-400 opacity-80" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-28 left-10 w-2 h-2 rounded-full bg-violet-400 opacity-75" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="absolute top-4 right-4 p-1.5 rounded-xl text-violet-200/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Glowing Star */}
        <div className="relative mx-auto w-24 h-24 mb-2 flex items-center justify-center animate-float-slow">
          <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-[0_0_24px_rgba(250,204,21,0.55)]" aria-hidden="true">
            <defs>
              <linearGradient id="gt-star-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="45%" stopColor="#FACC15" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
            <path
              d="M50 8 L61.5 34 L90 36.5 L68 55 L74.8 83 L50 67.8 L25.2 83 L32 55 L10 36.5 L38.5 34 Z"
              fill="url(#gt-star-g)"
              stroke="#FEF08A"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2
          id="celebration-title"
          className="text-2xl font-bold font-display text-white tracking-tight mb-2"
        >
          Tabriklaymiz!
        </h2>

        <p className="text-sm text-violet-200/90 leading-relaxed mb-5">
          Siz <span className="font-semibold text-white">{completedGoalsCount}</span> ta maqsadni
          to‘liq yakunladingiz!
          <span className="block text-xs text-violet-300/80 mt-1">
            «{goal.title}» — 100% bajarildi
          </span>
        </p>

        {/* Gift box SVG */}
        <div className="mx-auto w-20 h-20 mb-6 flex items-center justify-center">
          <svg viewBox="0 0 88 88" className="w-20 h-20 drop-shadow-[0_10px_22px_rgba(168,85,247,0.5)]" aria-hidden="true">
            <defs>
              <linearGradient id="gt-box-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FBBF24" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
              <linearGradient id="gt-ribbon-g" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C084FC" />
                <stop offset="100%" stopColor="#7C3AED" />
              </linearGradient>
            </defs>
            {/* Bow */}
            <path d="M44 26 C30 12, 16 18, 28 28 Z" fill="url(#gt-ribbon-g)" />
            <path d="M44 26 C58 12, 72 18, 60 28 Z" fill="url(#gt-ribbon-g)" />
            {/* Lid */}
            <rect x="14" y="26" width="60" height="14" rx="4" fill="url(#gt-box-g)" />
            {/* Box body */}
            <rect x="18" y="38" width="52" height="38" rx="5" fill="#F59E0B" />
            <rect x="18" y="38" width="24" height="38" rx="5" fill="#FBBF24" opacity="0.55" />
            {/* Vertical ribbon */}
            <rect x="38" y="26" width="12" height="50" fill="url(#gt-ribbon-g)" />
            {/* Horizontal ribbon */}
            <rect x="18" y="51" width="52" height="9" fill="url(#gt-ribbon-g)" opacity="0.92" />
          </svg>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 px-5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#7C3AED] via-[#6D28D9] to-[#4F46E5] hover:brightness-110 transition-all active:scale-[0.98] shadow-[0_10px_28px_-6px_rgba(124,58,237,0.75)] cursor-pointer"
        >
          Ajoyib!
        </button>
      </div>
    </div>
  );
}
