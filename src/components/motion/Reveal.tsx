'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK } from './gsap';

type RevealKind = 'rise' | 'window';

interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'ul' | 'ol' | 'dl' | 'li';
  /** `rise`: naik pelan. `window`: terbuka dari bentuk jendela kabin, untuk foto. */
  kind?: RevealKind;
  /** Anak-anaknya masuk bergantian, bukan wadahnya sekaligus. */
  group?: boolean;
  delay?: number;
  children: React.ReactNode;
}

/**
 * Masuk saat pertama terlihat. Tanpa JavaScript atau dengan gerak dikurangi,
 * isinya tampil biasa karena keadaan awal hanya dipasang oleh GSAP.
 */
export default function Reveal({ as: Tag = 'div', kind = 'rise', group, delay = 0, children, ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Yang sudah tampak di layar pertama jangan disembunyikan lagi.
    const targets = group ? Array.from(el.children) : [el];
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const scrollTrigger = { trigger: el, start: 'top 90%', once: true };
      if (kind === 'window') {
        gsap.fromTo(
          targets,
          { clipPath: 'inset(14% 20% 14% 20% round 7rem)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round var(--window))',
            duration: 1.2,
            ease: 'power3.inOut',
            delay,
            clearProps: 'clipPath',
            scrollTrigger,
          }
        );
        return;
      }
      gsap.from(targets, {
        autoAlpha: 0,
        y: 26,
        duration: 0.85,
        ease: 'power3.out',
        delay,
        stagger: Math.min(0.09, 0.6 / targets.length),
        clearProps: 'transform,opacity,visibility',
        scrollTrigger,
      });
    });
    return () => mm.revert();
  }, [kind, group, delay]);

  return React.createElement(Tag, { ref, ...rest }, children);
}
