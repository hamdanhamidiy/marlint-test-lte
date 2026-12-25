'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from './gsap';

interface TiltProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Kemiringan terbesar dalam derajat. */
  max?: number;
}

/** Permukaan yang miring dalam ruang 3D mengikuti kursor. Layar sentuh tidak terpengaruh. */
export default function Tilt({ max = 7, className = '', children, ...rest }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    // Lapisan 3D baru dibuat saat kartunya pertama kali disentuh kursor.
    let turn: { x: (value: number) => void; y: (value: number) => void } | null = null;
    const move = (event: PointerEvent) => {
      if (!turn) {
        gsap.set(el, { transformPerspective: 900 });
        turn = {
          x: gsap.quickTo(el, 'rotationX', { duration: 0.7, ease: 'power3.out' }),
          y: gsap.quickTo(el, 'rotationY', { duration: 0.7, ease: 'power3.out' }),
        };
      }
      const box = el.getBoundingClientRect();
      turn.y(((event.clientX - box.left) / box.width - 0.5) * 2 * max);
      turn.x(((event.clientY - box.top) / box.height - 0.5) * -2 * max);
    };
    const leave = () => {
      turn?.x(0);
      turn?.y(0);
    };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [max]);

  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
}
