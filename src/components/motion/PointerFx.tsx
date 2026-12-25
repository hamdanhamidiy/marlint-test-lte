'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from './gsap';

/**
 * Dua efek kursor untuk seluruh situs, dipasang sekali di layout:
 * - `.btn` mencatat titik kursor masuk, supaya warna hover mengalir dari sana;
 * - unsur dengan `data-cursor="Teks"` memunculkan label kecil yang mengikuti kursor.
 * Layar sentuh tidak memakai keduanya.
 */
export default function PointerFx() {
  const chipRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const chip = chipRef.current;
    if (!chip) return;

    const mark = (event: PointerEvent) => {
      const button = (event.target as Element | null)?.closest?.('.btn');
      if (!(button instanceof HTMLElement) || button.contains(event.relatedTarget as Node | null)) return;
      const box = button.getBoundingClientRect();
      button.style.setProperty('--x', `${event.clientX - box.left}px`);
      button.style.setProperty('--y', `${event.clientY - box.top}px`);
    };

    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const x = gsap.quickTo(chip, 'x', { duration: calm ? 0 : 0.45, ease: 'power3.out' });
    const y = gsap.quickTo(chip, 'y', { duration: calm ? 0 : 0.45, ease: 'power3.out' });
    let label = '';
    const move = (event: PointerEvent) => {
      const host = (event.target as Element | null)?.closest?.('[data-cursor]');
      const next = host?.getAttribute('data-cursor') ?? '';
      if (next !== label) {
        if (next) {
          chip.textContent = next;
          if (!label) gsap.set(chip, { x: event.clientX, y: event.clientY });
        }
        label = next;
        chip.dataset.show = next ? 'ya' : '';
      }
      if (label) {
        x(event.clientX);
        y(event.clientY);
      }
    };
    const hide = () => {
      label = '';
      chip.dataset.show = '';
    };

    document.addEventListener('pointerover', mark, { passive: true });
    document.addEventListener('pointerout', mark, { passive: true });
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerdown', hide, { passive: true });
    window.addEventListener('scroll', hide, { passive: true });
    return () => {
      document.removeEventListener('pointerover', mark);
      document.removeEventListener('pointerout', mark);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', hide);
      window.removeEventListener('scroll', hide);
    };
  }, []);

  return (
    <span aria-hidden="true" className="no-print pointer-events-none fixed left-0 top-0 z-[190]">
      <span
        ref={chipRef}
        className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-signal opacity-0 shadow-[0_10px_30px_-10px_rgb(11_31_63/0.45)] transition-opacity duration-200 data-[show=ya]:opacity-100"
        style={{ marginLeft: '1rem', marginTop: '1rem' }}
      />
    </span>
  );
}
