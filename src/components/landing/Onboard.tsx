'use client';

import React, { useEffect, useRef, useState } from 'react';
import HoistText from '@/components/motion/HoistText';
import { DESKTOP, gsap, MOTION_OK, ScrollTrigger } from '@/components/motion/gsap';

interface Scene {
  place: string;
  photo: string;
  alt: string;
  focus: string;
  who: string;
  ask: string;
  reply: string;
  term: string;
  meaning: string;
}

/** Percakapan nyata di tempat kerja kru hotel kapal pesiar. */
const SCENES: Scene[] = [
  {
    place: 'Resepsionis',
    photo: '/images/crew/resepsionis.webp',
    alt: 'Petugas resepsionis kapal pesiar berbicara dengan tamu di meja layanan',
    focus: '62% 40%',
    who: 'Tamu',
    ask: 'What time is the muster drill?',
    reply: 'At 16:00, ma’am. Please go to Muster Station C and bring your cruise card.',
    term: 'Muster drill',
    meaning: 'latihan berkumpul untuk keadaan darurat, wajib diikuti semua tamu.',
  },
  {
    place: 'Restoran',
    photo: '/images/crew/restoran.webp',
    alt: 'Pramusaji menyajikan hidangan kepada dua tamu di restoran kapal',
    focus: '66% 40%',
    who: 'Tamu',
    ask: 'Does this sauce contain nuts?',
    reply: 'Let me check with the galley before I serve it, sir.',
    term: 'Galley',
    meaning: 'dapur di atas kapal.',
  },
  {
    place: 'Kabin',
    photo: '/images/crew/kabin.webp',
    alt: 'Cabin steward menyerahkan handuk kepada tamu di pintu kabin',
    focus: '60% 35%',
    who: 'Tamu',
    ask: 'Could we have two more towels, please?',
    reply: 'Of course. I’ll bring them to your stateroom in ten minutes.',
    term: 'Stateroom',
    meaning: 'sebutan untuk kamar tamu di kapal.',
  },
  {
    place: 'Dapur',
    photo: '/images/crew/dapur.webp',
    alt: 'Juru masak menata piring di dapur kapal bersama kepala dapur',
    focus: '64% 40%',
    who: 'Chef',
    ask: 'How long for table twelve?',
    reply: 'Three minutes, Chef. The fish is on the pass.',
    term: 'The pass',
    meaning: 'meja serah tempat piring diambil pelayan.',
  },
];

export default function Onboard() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const mm = gsap.matchMedia();

    mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
      const photos = gsap.utils.toArray<HTMLElement>('[data-photo]', stage);
      const talks = gsap.utils.toArray<HTMLElement>('[data-talk]', stage);
      const steps = SCENES.length - 1;

      gsap.set(photos.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
      gsap.set(talks.slice(1), { autoAlpha: 0, y: 48 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.8,
          onUpdate: (self) => setActive(Math.min(steps, Math.round(self.progress * steps))),
        },
      });

      for (let i = 0; i < steps; i += 1) {
        const at = i + 0.18;
        tl.to(photos[i + 1], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.64, ease: 'power2.inOut' }, at)
          .to(photos[i], { yPercent: -9, duration: 0.64, ease: 'power2.inOut' }, at)
          .fromTo(
            photos[i + 1].querySelector('img'),
            { yPercent: 16, scale: 1.12 },
            { yPercent: 0, scale: 1, duration: 0.64, ease: 'power2.out' },
            at
          )
          .to(talks[i], { autoAlpha: 0, y: -40, duration: 0.24, ease: 'power1.in' }, at)
          .to(talks[i + 1], { autoAlpha: 1, y: 0, duration: 0.34, ease: 'power2.out' }, at + 0.3);
      }
      tl.to({}, { duration: 0.18 }, steps - 0.18 + 0.18);
    });

    return () => mm.revert();
  }, []);

  /** Klik nama tempat langsung menggulir ke adegannya. */
  const goTo = (index: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const travel = stage.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (travel * index) / (SCENES.length - 1), behavior: 'smooth' });
    ScrollTrigger.update();
  };

  return (
    <section ref={rootRef} id="kapal" className="bg-white">
      <div className="page-x mx-auto max-w-page pt-24 lg:pt-40">
        <HoistText className="wide max-w-[19ch] text-display font-bold">
          Bahasa Inggris yang dipakai setiap hari di kapal.
        </HoistText>
        <p className="mt-6 max-w-[42rem] text-lead text-ink-2 lg:mt-8">
          Tamunya datang dari banyak negara, krunya juga. Kalimat-kalimat pendek seperti ini yang
          membuat pekerjaan berjalan.
        </p>
      </div>

      {/* Layar lebar: satu bingkai foto, empat tempat kerja. */}
      <div ref={stageRef} className="relative mt-16 hidden h-[400vh] motion-reduce:h-auto lg:block">
        <div className="sticky top-0 h-screen motion-reduce:static motion-reduce:h-auto">
          <div className="page-x mx-auto grid h-full max-w-page grid-cols-12 items-center gap-x-8 py-16">
            <ul className="col-span-2 self-end pb-2">
              {SCENES.map((scene, i) => (
                <li key={scene.place}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={active === i}
                    className={`flex w-full items-center py-2 text-left text-lg transition-colors duration-300 ${
                      active === i ? 'font-semibold text-hull' : 'text-ink-3 hover:text-hull'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`h-3 bg-buoy transition-[width,margin] duration-500 ease-hoist ${active === i ? 'mr-3 w-7' : 'mr-0 w-0'}`}
                      style={{ clipPath: 'polygon(0 0, 100% 0, 78% 50%, 100% 100%, 0 100%)' }}
                    />
                    {scene.place}
                  </button>
                </li>
              ))}
            </ul>

            <div className="relative col-span-6 h-[min(74vh,46rem)] overflow-hidden bg-sky-200">
              {SCENES.map((scene, i) => (
                <div key={scene.photo} data-photo className="absolute inset-0 overflow-hidden will-change-transform">
                  <img
                    src={scene.photo}
                    alt={scene.alt}
                    width={1376}
                    height={768}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: scene.focus }}
                  />
                </div>
              ))}
            </div>

            <div className="relative col-span-4 h-[min(74vh,46rem)]">
              {SCENES.map((scene) => (
                <div
                  key={scene.place}
                  data-talk
                  className="absolute inset-0 flex flex-col justify-end motion-reduce:relative motion-reduce:mb-12"
                >
                  <Talk scene={scene} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Ponsel dan tablet: empat adegan berurutan. */}
      <div className="page-x mx-auto mt-12 grid max-w-page gap-16 pb-24 sm:grid-cols-2 sm:gap-x-8 lg:hidden">
        {SCENES.map((scene) => (
          <article key={scene.place}>
            <img
              src={scene.photo}
              alt={scene.alt}
              width={1376}
              height={768}
              loading="lazy"
              className="aspect-[5/4] w-full object-cover"
              style={{ objectPosition: scene.focus }}
            />
            <h3 className="mt-5 text-lg font-semibold">{scene.place}</h3>
            <div className="mt-4">
              <Talk scene={scene} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Talk({ scene }: { scene: Scene }) {
  return (
    <>
      <dl className="space-y-6">
        <div>
          <dt className="text-sm text-ink-2">{scene.who}</dt>
          <dd lang="en" className="mt-1 text-[1.35rem] leading-snug text-ink-2 lg:text-2xl">
            {scene.ask}
          </dd>
        </div>
        <div>
          <dt className="text-sm font-semibold text-signal">Anda</dt>
          <dd
            lang="en"
            className="semiwide mt-1 text-[1.6rem] font-semibold leading-[1.16] tracking-[-0.025em] lg:text-[clamp(1.7rem,2.35vw,2.6rem)]"
          >
            {scene.reply}
          </dd>
        </div>
      </dl>
      <p className="mt-8 border-t border-line pt-4 text-sm text-ink-2">
        <strong className="font-semibold text-hull" lang="en">
          {scene.term}
        </strong>
        : {scene.meaning}
      </p>
    </>
  );
}
