'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK, SplitText } from './gsap';

interface HoistTextProps {
  as?: 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
  id?: string;
  children: React.ReactNode;
}

/**
 * Judul yang dikerek naik baris demi baris saat pertama terlihat. Barisnya
 * dihitung ulang kalau lebar layar atau huruf berubah.
 */
export default function HoistText({ as: Tag = 'h2', className, id, children }: HoistTextProps) {
  const ref = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'hl',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 112,
            duration: 1.05,
            ease: 'expo.out',
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: 'top 84%', once: true },
          }),
      });
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
