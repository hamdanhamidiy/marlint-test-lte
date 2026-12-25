'use client';

import React, { useEffect, useRef } from 'react';
import { gsap, MOTION_OK } from '@/components/motion/gsap';

const LINE = 'Enam puluh soal bahasa Inggris tentang pekerjaan Anda di kapal, dari menyapa tamu sampai muster drill.';
const NOTE = 'Skor dan level CEFR keluar begitu Anda selesai.';

/** Satu kalimat yang terisi kata demi kata mengikuti gulir. */
export default function Statement() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.fromTo(
        root.querySelectorAll('[data-word]'),
        { opacity: 0.13 },
        {
          opacity: 1,
          ease: 'none',
          duration: 1,
          stagger: 0.55,
          scrollTrigger: { trigger: root, start: 'top 45%', end: 'bottom 88%', scrub: true },
        }
      );
    });
    return () => mm.revert();
  }, []);

  const words = (text: string) =>
    text.split(' ').map((word, i) => (
      <React.Fragment key={i}>
        <span data-word>{word}</span>{' '}
      </React.Fragment>
    ));

  return (
    <section ref={rootRef} aria-label="Tentang simulasi" className="relative bg-white lg:h-[170vh]">
      <div className="page-x sticky top-0 mx-auto flex max-w-page flex-col items-center justify-center py-24 text-center lg:h-screen lg:py-0 lg:pt-[var(--nav-h)]">
        <p className="wide max-w-[17em] text-balance text-[clamp(2rem,5.1vw,5.1rem)] leading-[1.04] tracking-[-0.045em] text-hull">{words(LINE)}</p>
        <p className="mt-8 text-lead font-medium text-signal">{words(NOTE)}</p>
      </div>
    </section>
  );
}
