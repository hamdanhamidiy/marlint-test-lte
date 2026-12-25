'use client';

import React, { useEffect, useRef } from 'react';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import HoistText from '@/components/motion/HoistText';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { PHOTOS, type PhotoKey } from '@/lib/photos';
import Bubble from './Bubble';

const FAN: Array<{ photo: PhotoKey; className: string; from: number }> = [
  { photo: 'final', className: 'left-0 top-[9%] -rotate-[7deg] group-hover:-translate-x-[7%] group-hover:-rotate-[10deg]', from: 34 },
  { photo: 'promenade', className: 'right-0 top-[9%] rotate-[7deg] group-hover:translate-x-[7%] group-hover:rotate-[10deg]', from: -34 },
  { photo: 'service', className: 'left-1/2 top-0 z-10 -translate-x-1/2 group-hover:-translate-y-[2.5%]', from: 0 },
];

/** Siapa di balik simulasi ini, dengan tiga foto yang mekar seperti kipas. */
export default function About() {
  const fanRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fan = fanRef.current;
    if (!fan) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(fan.querySelectorAll('[data-card]'), {
        xPercent: (_, el: HTMLElement) => Number(el.dataset.from),
        rotation: 0,
        yPercent: 16,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.07,
        ease: 'back.out(1.35)',
        scrollTrigger: { trigger: fan, start: 'top 78%', once: true },
      });
      gsap.from(fan.querySelectorAll('[data-bubble]'), {
        autoAlpha: 0,
        y: 24,
        scale: 0.86,
        duration: 0.7,
        stagger: 0.35,
        delay: 0.65,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: fan, start: 'top 78%', once: true },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="tentang" aria-labelledby="judul-tentang" className="overflow-hidden bg-white">
      <div className="page-x mx-auto grid max-w-page items-center gap-x-12 gap-y-14 py-20 lg:grid-cols-12 lg:py-32">
        <div className="lg:col-span-5">
          <HoistText id="judul-tentang" className="wide text-display text-hull">
            Belajar di Pare, bekerja di laut.
          </HoistText>
          <p className="mt-6 max-w-[30rem] text-lead text-ink-2">
            LTE Cruise adalah tempat belajar bahasa Inggris dan perhotelan kapal pesiar di Kampung Inggris, Pare. Simulasi
            ini membantu Anda mengukur kesiapan sebelum wawancara agensi dan tes Marlins resmi.
          </p>
        </div>

        <div className="lg:col-span-7">
          <div ref={fanRef} className="group relative mx-auto aspect-[1/0.84] w-full max-w-[42rem] sm:aspect-[1/0.76]">
            {FAN.map((card) => (
              <div key={card.photo} data-card data-from={card.from} className={`absolute inset-0 ${card.photo === 'service' ? 'z-10' : ''} pointer-events-none`}>
                <div className={`pointer-events-auto absolute w-[45%] transition-transform duration-700 ease-hoist ${card.className}`}>
                  <DepartmentArt
                    department={card.photo}
                    label={PHOTOS[card.photo].alt}
                    className="aspect-[3/4.3] rounded-[1.6rem] shadow-[0_40px_70px_-40px_rgb(11_31_63/0.6)]"
                    sizes="(min-width: 1024px) 24vw, 45vw"
                  />
                </div>
              </div>
            ))}
            <div data-bubble className="absolute -right-1 top-[6%] z-20 sm:right-[4%]">
              <Bubble who="guest">Hi, is this table taken?</Bubble>
            </div>
            <div data-bubble className="absolute bottom-[1%] left-0 z-20 sm:left-[9%]">
              <Bubble who="crew">Not at all. Let me get you a menu.</Bubble>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
