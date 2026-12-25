'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK, SplitText } from '@/components/motion/gsap';

/** Sudut pandang situs ini, terbaca kata demi kata mengikuti gulir. */
export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const split = SplitText.create(el, { type: 'words' });
      gsap.fromTo(
        split.words,
        { opacity: 0.16 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: true },
        }
      );
      return () => split.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="relative z-10 -mt-10 rounded-t-[2.75rem] bg-white">
      <div className="page-x mx-auto max-w-page py-28 lg:py-48">
        <p
          ref={ref}
          className="wide max-w-[64rem] text-[clamp(1.85rem,4.1vw,4rem)] leading-[1.1] text-hull"
        >
          Tamu tidak akan menguji grammar Anda. Mereka bertanya di mana handuknya, apa isi supnya, dan jam berapa kapal
          berangkat. Latihan di sini memakai percakapan seperti itu.
        </p>
      </div>
    </section>
  );
}
