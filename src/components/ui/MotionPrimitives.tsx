'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Precision top scroll-progress hairline bar.
 * Tracks vertical document scroll smoothly via requestAnimationFrame.
 */
export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 20 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${progress})`;
        barRef.current.style.opacity = progress > 0.005 ? '1' : '0';
      }
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-[70] h-[2px] bg-transparent no-print"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-zinc-950 transition-opacity duration-200 will-change-transform"
        style={{ transform: 'scaleX(0)', opacity: 0 }}
      />
    </div>
  );
}

/**
 * Editorial clipped reveal — crisp slide-up + opacity with zero cheesy blur.
 */
interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
}

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 24,
  once = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        transition: `opacity 0.72s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 0.72s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}

/**
 * Masked line-by-line typography reveal (Pacome Pertant / Antigravity editorial signature).
 */
interface RevealTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function RevealText({ children, className = '', delay = 0 }: RevealTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={ref} className={`inline-block overflow-hidden align-bottom ${className}`}>
      <span
        className="inline-block will-change-transform"
        style={{
          transform: visible ? 'translate3d(0, 0%, 0)' : 'translate3d(0, 108%, 0)',
          opacity: visible ? 1 : 0,
          transition: `transform 0.85s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        }}
      >
        {children}
      </span>
    </span>
  );
}

/**
 * Subtle magnetic button/link wrapper for fine-pointer desktop interaction.
 */
interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({ children, className = '', strength = 0.18 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };

  const handleMouseLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Architectural surface card with restrained pointer-tracking radial sheen.
 */
interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  tone?: 'light' | 'dark';
}

export function SpotlightCard({
  children,
  className = '',
  tone = 'light',
  ...props
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0, active: false });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleLeave = () => {
    setCoords((prev) => ({ ...prev, active: false }));
  };

  const gradient =
    tone === 'dark'
      ? `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, rgba(255,255,255,0.075), transparent 65%)`
      : `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, rgba(10,10,11,0.04), transparent 65%)`;

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: gradient,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Seamless kinetic typographic marquee (Pacome Pertant inspired rhythm strip).
 */
interface KineticMarqueeProps {
  items: string[];
  dark?: boolean;
  className?: string;
}

export function KineticMarquee({ items, dark = false, className = '' }: KineticMarqueeProps) {
  const trackItems = [...items, ...items, ...items, ...items];

  return (
    <div
      data-cursor-theme={dark ? 'dark' : 'light'}
      className={`relative overflow-hidden border-y select-none ${
        dark
          ? 'bg-[#090A0C] border-white/10 text-zinc-400'
          : 'bg-[#F5F5F3] border-zinc-200/90 text-zinc-600'
      } ${className}`}
    >
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] py-3.5">
        {trackItems.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-6 pr-6 font-mono text-[11px] font-medium uppercase tracking-[0.18em] whitespace-nowrap"
          >
            <span>{item}</span>
            <span
              className={`h-1 w-1 rounded-full ${
                dark ? 'bg-zinc-600' : 'bg-zinc-400'
              }`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Subtle scroll-linked parallax container for editorial depth.
 */
interface ParallaxDepthProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

export function ParallaxDepth({
  children,
  speed = 0.08,
  className = '',
}: ParallaxDepthProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let rafId: number | null = null;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elCenter = rect.top + rect.height / 2;
      const offset = (elCenter - viewportCenter) * speed;
      const clamped = Math.max(-36, Math.min(36, offset));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
      rafId = null;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
