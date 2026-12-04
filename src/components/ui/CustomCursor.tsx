'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

type CursorVariant = 'default' | 'pointer' | 'label' | 'text';
type CursorMode = 'off' | 'public' | 'opt-in';

/**
 * Maritime Editorial Custom Cursor powered by a single GSAP quickTo engine.
 * - 'public' mode ('/' and '/verify'): full editorial cursor with hover & label states.
 * - 'opt-in' mode ('/student/*' excluding exam room, checkout, forms): activates ONLY when hovering
 *   explicit visual showcase elements marked with [data-cursor-area="editorial"]. Native cursor
 *   remains undisturbed on navigation, forms, buttons, tables, and modals.
 * - 'off' mode: strictly disabled on exam room (/student/test/take/*), checkout, admin, auth,
 *   touchscreens, and prefers-reduced-motion.
 */
export default function CustomCursor() {
  const pathname = usePathname() || '';
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [variant, setVariant] = useState<CursorVariant>('default');
  const [label, setLabel] = useState<string>('');
  const [isDarkSurface, setIsDarkSurface] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  const cursorMode: CursorMode = (() => {
    if (pathname === '/' || pathname === '/verify') return 'public';
    if (
      pathname.startsWith('/student/test/take/') ||
      pathname.startsWith('/student/checkout/') ||
      pathname.startsWith('/admin') ||
      pathname === '/login' ||
      pathname === '/register'
    ) {
      return 'off';
    }
    if (pathname.startsWith('/student/')) return 'opt-in';
    return 'off';
  })();

  useEffect(() => {
    if (typeof window === 'undefined' || cursorMode === 'off') {
      setEnabled(false);
      setVisible(false);
      document.documentElement.classList.remove('has-custom-cursor', 'has-optin-cursor');
      return;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      const ok = finePointer.matches && !reducedMotion.matches;
      setEnabled(ok);
      document.documentElement.classList.remove('has-custom-cursor', 'has-optin-cursor');
      if (ok) {
        if (cursorMode === 'public') {
          document.documentElement.classList.add('has-custom-cursor');
        } else if (cursorMode === 'opt-in') {
          document.documentElement.classList.add('has-optin-cursor');
        }
      } else {
        setVisible(false);
      }
    };

    evaluate();
    finePointer.addEventListener('change', evaluate);
    reducedMotion.addEventListener('change', evaluate);

    return () => {
      finePointer.removeEventListener('change', evaluate);
      reducedMotion.removeEventListener('change', evaluate);
      document.documentElement.classList.remove('has-custom-cursor', 'has-optin-cursor');
    };
  }, [cursorMode]);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    gsap.set([dotRef.current, ringRef.current], { xPercent: -50, yPercent: -50 });
    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.12, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.12, ease: 'power3.out' });
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.32, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.32, ease: 'power3.out' });

    const handleMouseMove = (e: MouseEvent) => {
      dotX(e.clientX);
      dotY(e.clientY);
      ringX(e.clientX);
      ringY(e.clientY);

      const target = e.target as HTMLElement | null;
      if (!target) {
        setVisible(false);
        return;
      }

      // In opt-in mode (internal student portal), ONLY activate inside [data-cursor-area="editorial"]
      if (cursorMode === 'opt-in') {
        const editorialArea = target.closest('[data-cursor-area="editorial"]') as HTMLElement | null;
        if (!editorialArea || target.closest('input, textarea, select, [role="dialog"]')) {
          setVisible(false);
          setVariant('default');
          setLabel('');
          return;
        }

        setVisible(true);
        const darkAncestor = target.closest('[data-cursor-theme="dark"]');
        setIsDarkSurface(Boolean(darkAncestor));

        const labeledEl = target.closest('[data-cursor-label]') as HTMLElement | null;
        const customText =
          labeledEl?.getAttribute('data-cursor-label') ||
          editorialArea.getAttribute('data-cursor-label') ||
          'LIHAT';
        setVariant('label');
        setLabel(customText);
        return;
      }

      // Public editorial routes ('/' and '/verify')
      setVisible(true);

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
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [enabled, cursorMode]);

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
