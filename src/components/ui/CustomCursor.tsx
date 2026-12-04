'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

type CursorVariant = 'default' | 'pointer' | 'label' | 'text';

/**
 * Maritime Editorial Custom Cursor powered by GSAP quickTo (zero duplicate RAF loops).
 * Scoped strictly to public editorial pages ('/' and '/verify'):
 * - Automatically disabled on touchscreens, prefers-reduced-motion, dashboard, admin, auth forms, and exam room.
 * - Never intercepts pointer events or alters hit targets.
 */
export default function CustomCursor() {
  const pathname = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [label, setLabel] = useState<string>('');
  const [isDarkSurface, setIsDarkSurface] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  // Scoped strictly to public editorial routes (never active in exam, dashboard, admin, or auth forms)
  const isPublicEditorialRoute = pathname === '/' || pathname === '/verify';

  useEffect(() => {
    if (typeof window === 'undefined' || !isPublicEditorialRoute) {
      setEnabled(false);
      setVisible(false);
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const ok = finePointer.matches && !reducedMotion.matches;
      setEnabled(ok);
      if (ok) {
        document.documentElement.classList.add('has-custom-cursor');
      } else {
        document.documentElement.classList.remove('has-custom-cursor');
      }
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [isPublicEditorialRoute]);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    // Single GSAP quickTo interpolation engine — zero manual requestAnimationFrame loop
    gsap.set([dotRef.current, ringRef.current], { xPercent: -50, yPercent: -50 });
    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.34, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.34, ease: 'power3.out' });

    const handleMouseMove = (e: MouseEvent) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const darkAncestor = target.closest('[data-cursor-theme="dark"]');
      const lightAncestor = target.closest('[data-cursor-theme="light"]');
      if (darkAncestor && (!lightAncestor || !darkAncestor.contains(lightAncestor))) {
        setIsDarkSurface(true);
      } else {
        setIsDarkSurface(false);
      }

      if (target.closest('input, textarea, select, [contenteditable="true"]')) {
        setVariant('text');
        setLabel('');
        return;
      }

      const labeledEl = target.closest('[data-cursor-label]') as HTMLElement | null;
      if (labeledEl) {
        const customText = labeledEl.getAttribute('data-cursor-label') || '';
        if (customText) {
          setVariant('label');
          setLabel(customText);
          return;
        }
      }

      const interactiveEl = target.closest(
        'a, button, [role="button"], summary, label[for], [data-cursor="pointer"]'
      );
      if (interactiveEl) {
        setVariant('pointer');
        setLabel('');
        return;
      }

      setVariant('default');
      setLabel('');
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isHiddenForText = variant === 'text';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden no-print"
    >
      {/* Trailing Ring / Contextual Editorial Pill */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 will-change-transform transition-opacity duration-200"
        style={{ opacity: visible && !isHiddenForText ? 1 : 0 }}
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            variant === 'label'
              ? isDarkSurface
                ? 'h-9 px-4 bg-white text-[#081B32] shadow-lg'
                : 'h-9 px-4 bg-[#081B32] text-white shadow-lg'
              : variant === 'pointer'
              ? isDarkSurface
                ? 'h-10 w-10 border border-white/80 bg-white/10 backdrop-blur-[2px]'
                : 'h-10 w-10 border border-[#0284C7]/75 bg-[#0284C7]/[0.06] backdrop-blur-[2px]'
              : isDarkSurface
              ? 'h-7 w-7 border border-white/40 bg-transparent'
              : 'h-7 w-7 border border-[#081B32]/25 bg-transparent'
          } ${isPressed ? 'scale-90' : 'scale-100'}`}
        >
          {variant === 'label' && (
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Precision Core Dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 will-change-transform transition-opacity duration-150"
        style={{ opacity: visible && !isHiddenForText && variant !== 'label' ? 1 : 0 }}
      >
        <div
          className={`rounded-full transition-transform duration-200 ease-out ${
            variant === 'pointer'
              ? isDarkSurface
                ? 'h-1.5 w-1.5 bg-white'
                : 'h-1.5 w-1.5 bg-[#0284C7]'
              : isDarkSurface
              ? 'h-1.5 w-1.5 bg-white'
              : 'h-1.5 w-1.5 bg-[#081B32]'
          } ${isPressed ? 'scale-150' : 'scale-100'}`}
        />
      </div>
    </div>
  );
}
