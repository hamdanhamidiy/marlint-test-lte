'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

type CursorVariant = 'default' | 'pointer' | 'label' | 'text';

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

  const mouse = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const dotPos = useRef({ x: -100, y: -100 });
  const rafId = useRef<number | null>(null);

  // Disable custom cursor during timed CBT exams so native pointer stays unobstructed
  const isExamMode = pathname?.includes('/student/test/take/');

  useEffect(() => {
    if (typeof window === 'undefined' || isExamMode) {
      setEnabled(false);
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
  }, [isExamMode]);

  useEffect(() => {
    if (!enabled) return;

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Detect dark surface polarity
      const darkAncestor = target.closest('[data-cursor-theme="dark"]');
      const lightAncestor = target.closest('[data-cursor-theme="light"]');
      if (darkAncestor && (!lightAncestor || darkAncestor.contains(lightAncestor) === false)) {
        setIsDarkSurface(true);
      } else {
        setIsDarkSurface(false);
      }

      // Detect form text inputs — stay out of the way for native I-beam caret
      if (
        target.closest('input, textarea, select, [contenteditable="true"]')
      ) {
        setVariant('text');
        setLabel('');
        return;
      }

      // Detect explicit editorial cursor label
      const labeledEl = target.closest('[data-cursor-label]') as HTMLElement | null;
      if (labeledEl) {
        const customText = labeledEl.getAttribute('data-cursor-label') || '';
        if (customText) {
          setVariant('label');
          setLabel(customText);
          return;
        }
      }

      // Detect standard interactive targets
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

    const animate = () => {
      // Crisp near-instant core dot, fluid inertial outer ring
      dotPos.current.x += (mouse.current.x - dotPos.current.x) * 0.45;
      dotPos.current.y += (mouse.current.y - dotPos.current.y) * 0.45;

      ringPos.current.x += (mouse.current.x - ringPos.current.x) * 0.16;
      ringPos.current.y += (mouse.current.y - ringPos.current.y) * 0.16;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotPos.current.x}px, ${dotPos.current.y}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      rafId.current = window.requestAnimationFrame(animate);
    };

    rafId.current = window.requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      if (rafId.current) window.cancelAnimationFrame(rafId.current);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isHiddenForText = variant === 'text';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden no-print"
    >
      {/* Trailing architectural ring / contextual pill */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 will-change-transform transition-[opacity] duration-200"
        style={{
          opacity: visible && !isHiddenForText ? 1 : 0,
        }}
      >
        <div
          className={`flex items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            variant === 'label'
              ? isDarkSurface
                ? 'h-9 px-3.5 bg-white text-zinc-950 shadow-lg'
                : 'h-9 px-3.5 bg-zinc-950 text-white shadow-lg'
              : variant === 'pointer'
              ? isDarkSurface
                ? 'h-11 w-11 border border-white/70 bg-white/10 backdrop-blur-[2px]'
                : 'h-11 w-11 border border-zinc-900/60 bg-zinc-900/[0.04] backdrop-blur-[2px]'
              : isDarkSurface
              ? 'h-8 w-8 border border-white/40 bg-transparent'
              : 'h-8 w-8 border border-zinc-900/25 bg-transparent'
          } ${isPressed ? 'scale-90' : 'scale-100'}`}
        >
          {variant === 'label' && (
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </div>

      {/* Precision core dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 will-change-transform transition-[opacity] duration-150"
        style={{
          opacity: visible && !isHiddenForText && variant !== 'label' ? 1 : 0,
        }}
      >
        <div
          className={`rounded-full transition-all duration-200 ease-out ${
            variant === 'pointer'
              ? isDarkSurface
                ? 'h-1.5 w-1.5 bg-white'
                : 'h-1.5 w-1.5 bg-zinc-950'
              : isDarkSurface
              ? 'h-1.5 w-1.5 bg-white'
              : 'h-1.5 w-1.5 bg-zinc-950'
          } ${isPressed ? 'scale-150' : 'scale-100'}`}
        />
      </div>
    </div>
  );
}
