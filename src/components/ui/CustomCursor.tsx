'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';

type CursorVariant = 'default' | 'pointer' | 'label' | 'text';
type CursorMode = 'off' | 'public' | 'opt-in';

/**
 * Maritime Swiss Editorial Custom Cursor (V4 Hardened — Single GSAP quickTo engine).
 * - Automatically clears stale labels on scroll, route change, modal open, or pointer leave.
 * - 'public' mode ('/' and '/verify'): full editorial cursor with LIHAT/JELAJAHI/MULAI pills.
 * - 'opt-in' mode ('/student/*' excluding exam room, checkout, forms): active ONLY inside
 *   explicit [data-cursor-area="editorial"] visual elements.
 * - Strictly disabled on exam room, checkout, admin, auth, forms, tables, modals, touch, reduced-motion.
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
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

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

  // Always reset cursor state cleanly on route navigation
  useEffect(() => {
    setVisible(false);
    setVariant('default');
    setLabel('');
    setIsPressed(false);
  }, [pathname]);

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
    const dotX = gsap.quickTo(dotRef.current, 'x', { duration: 0.1, ease: 'power3.out' });
    const dotY = gsap.quickTo(dotRef.current, 'y', { duration: 0.1, ease: 'power3.out' });
    const ringX = gsap.quickTo(ringRef.current, 'x', { duration: 0.28, ease: 'power3.out' });
    const ringY = gsap.quickTo(ringRef.current, 'y', { duration: 0.28, ease: 'power3.out' });

    const resetCursor = () => {
      setVisible(false);
      setVariant('default');
      setLabel('');
    };

    const inspectTarget = (target: HTMLElement | null) => {
      if (!target) {
        resetCursor();
        return;
      }

      // Immediately defer to native cursor inside dialogs/modals, forms, nav chrome, or data tables
      if (
        target.closest(
          '[role="dialog"], [aria-modal="true"], table, thead, tbody, aside, header, form'
        )
      ) {
        if (cursorMode === 'opt-in') {
          resetCursor();
          return;
        }
      }

      if (cursorMode === 'opt-in') {
        const editorialArea = target.closest('[data-cursor-area="editorial"]') as HTMLElement | null;
        if (!editorialArea || target.closest('input, textarea, select, [role="dialog"], [aria-modal="true"]')) {
          resetCursor();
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

    const handleMouseMove = (e: MouseEvent) => {
      lastPosRef.current = { x: e.clientX, y: e.clientY };
      dotX(e.clientX);
      dotY(e.clientY);

      // Subtle cursor-only magnetic pull toward selected public CTA centers (never shifts click target)
      const target = e.target as HTMLElement | null;
      const magneticEl =
        cursorMode === 'public'
          ? (target?.closest('[data-cursor-magnetic]') as HTMLElement | null)
          : null;

      if (magneticEl) {
        const rect = magneticEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        ringX(e.clientX + (cx - e.clientX) * 0.18);
        ringY(e.clientY + (cy - e.clientY) * 0.18);
      } else {
        ringX(e.clientX);
        ringY(e.clientY);
      }

      inspectTarget(target);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Tab') {
        resetCursor();
      }
    };

    // Re-evaluate element under pointer on scroll so labels never linger after scrolling away
    const handleScroll = () => {
      if (!lastPosRef.current) {
        if (cursorMode === 'opt-in') resetCursor();
        return;
      }
      const el = document.elementFromPoint(lastPosRef.current.x, lastPosRef.current.y) as HTMLElement | null;
      inspectTarget(el);
    };

    const handleMouseLeave = () => resetCursor();
    const handleBlur = () => resetCursor();
    const handleMouseDown = () => setIsPressed(true);
    const handleMouseUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true, capture: true });
    window.addEventListener('blur', handleBlur);
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('keydown', handleKeyDown);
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
      <div
        ref={ringRef}
        className="fixed left-0 top-0 will-change-transform transition-opacity duration-150"
        style={{ opacity: visible && !isHiddenForText ? 1 : 0 }}
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            variant === 'label'
              ? isDarkSurface
                ? 'h-8 px-3.5 bg-white text-[#101D42] shadow-lg'
                : 'h-8 px-3.5 bg-[#2949B8] text-white shadow-lg'
              : variant === 'pointer'
              ? isDarkSurface
                ? 'h-9 w-9 border border-white/80 bg-white/10 backdrop-blur-[2px]'
                : 'h-9 w-9 border border-[#2949B8]/80 bg-[#2949B8]/[0.08] backdrop-blur-[2px]'
              : isDarkSurface
              ? 'h-7 w-7 border border-white/45 bg-transparent'
              : 'h-7 w-7 border border-[#2949B8]/35 bg-transparent'
          } ${isPressed ? 'scale-90' : 'scale-100'}`}
        >
          {variant === 'label' && (
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </div>

      <div
        ref={dotRef}
        className="fixed left-0 top-0 will-change-transform transition-opacity duration-150"
        style={{ opacity: visible && !isHiddenForText && variant !== 'label' ? 1 : 0 }}
      >
        <div
          className={`rounded-full transition-transform duration-150 ease-out ${
            variant === 'pointer'
              ? isDarkSurface
                ? 'h-1.5 w-1.5 bg-[#D8B66B]'
                : 'h-1.5 w-1.5 bg-[#2949B8]'
              : isDarkSurface
              ? 'h-1.5 w-1.5 bg-white'
              : 'h-1.5 w-1.5 bg-[#101D42]'
          } ${isPressed ? 'scale-150' : 'scale-100'}`}
        />
      </div>
    </div>
  );
}
