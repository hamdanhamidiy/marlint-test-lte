'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK } from './gsap';

/** Angka yang menghitung naik sekali saat pertama terlihat. Nilai akhirnya sudah ada di HTML. */
export default function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const state = { n: 0 };
      gsap.to(state, {
        n: value,
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 95%', once: true },
        onUpdate: () => {
          el.textContent = String(Math.round(state.n));
        },
      });
      return () => {
        el.textContent = String(value);
      };
    });
    return () => mm.revert();
  }, [value]);

  return (
    <span ref={ref} className={`font-data ${className ?? ''}`}>
      {value}
    </span>
  );
}
