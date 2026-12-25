'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import HoistText from '@/components/motion/HoistText';
import { DESKTOP, gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import { PHOTOS } from '@/lib/photos';
import type { Department } from '@/lib/packages';
import Bubble from './Bubble';

interface Deck {
  key: Department;
  name: string;
  tasks: string;
  guest: string;
  /** Siapa yang bicara, kalau bukan tamu. */
  speaker?: string;
  crew: string;
  tests: string;
  /** Biru yang makin terang dari dek ke dek. */
  tone: string;
}

const DECKS: Deck[] = [
  {
    key: 'housekeeping',
    name: 'Housekeeping',
    tasks: 'Merapikan kabin, turndown service, dan menjawab permintaan tamu lewat telepon.',
    guest: 'My room hasn’t been cleaned yet.',
    crew: 'I’m sorry, sir. I’ll take care of it right now.',
    tests: 'Test 2',
    tone: '#0B1F3F',
  },
  {
    key: 'restaurant',
    name: 'Restoran',
    tasks: 'Menyambut tamu, menjelaskan menu, mencatat pesanan, dan menangani alergi makanan.',
    guest: 'Does this soup contain nuts?',
    crew: 'It does, madam. May I suggest the tomato soup?',
    tests: 'Test 4',
    tone: '#0D2856',
  },
  {
    key: 'bar',
    name: 'Bar',
    tasks: 'Menawarkan minuman, menjelaskan paket, dan menolak dengan sopan bila tamu sudah cukup.',
    guest: 'What would you recommend?',
    crew: 'Our mango mojito is very popular. Would you like to try it?',
    tests: 'Test 5',
    tone: '#0F336F',
  },
  {
    key: 'galley',
    name: 'Galley',
    tasks: 'Membaca resep dan label alergen, mengikuti instruksi chef, dan menjaga suhu penyimpanan.',
    speaker: 'Chef',
    guest: 'Table nine has a seafood allergy.',
    crew: 'Yes, Chef. I’ll use a clean pan and a separate board.',
    tests: 'Test 3 dan 9',
    tone: '#113E89',
  },
  {
    key: 'front-office',
    name: 'Front office',
    tasks: 'Check-in, kartu kabin, informasi pelabuhan, tagihan, dan keluhan tamu.',
    guest: 'What time do we need to be back on board?',
    crew: 'By 5:30 p.m., sir. The ship leaves at six.',
    tests: 'Test 6 dan 8',
    tone: '#1349AD',
  },
  {
    key: 'safety',
    name: 'Keselamatan',
    tasks: 'Muster drill, mengarahkan tamu ke titik kumpul, dan memahami pengumuman darurat.',
    guest: 'Where is my muster station?',
    crew: 'Station B, on deck 5. Please follow me.',
    tests: 'Test 7',
    tone: '#1554D1',
  },
];

const LAST = DECKS.length - 1;

/**
 * Enam departemen sebagai lembar yang bertumpuk. Setiap lembar selebar layar
 * dikurangi punggung lembar lain, jadi yang bergerak hanya posisinya.
 */
export default function Departments() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const { to } = useSmoothScroll();

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(DESKTOP, () => {
      trigger.current = ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (self) => setActive(Math.min(LAST, Math.floor(self.progress * DECKS.length))),
      });
      return () => {
        trigger.current = null;
      };
    });
    return () => mm.revert();
  }, []);

  const open = (i: number) => {
    const t = trigger.current;
    if (t) to(t.start + ((i + 0.5) / DECKS.length) * (t.end - t.start));
  };

  return (
    <section id="departemen" aria-labelledby="judul-departemen" className="bg-white">
      <div className="page-x mx-auto max-w-page pb-12 pt-6 lg:pb-16 lg:pt-0">
        <HoistText id="judul-departemen" className="wide max-w-[14em] text-display text-hull">
          Di bagian mana Anda akan bekerja?
        </HoistText>
      </div>

      {/* Layar lebar */}
      <div ref={rootRef} className="relative hidden h-[330vh] lg:block" style={{ '--tab': 'clamp(64px, 5.2vw, 84px)' } as React.CSSProperties}>
        <div data-tone="dark" className="sticky top-[var(--nav-h)] h-[calc(100vh-var(--nav-h))] min-h-[33rem] overflow-hidden bg-hull text-white">
          {DECKS.map((deck, i) => {
            const on = i === active;
            const x = i <= active ? `calc(var(--tab) * ${i})` : `calc(100% + var(--tab) * ${i - 1})`;
            return (
              <article
                key={deck.key}
                className="absolute inset-y-0 left-0 flex transition-transform duration-[950ms] ease-hoist will-change-transform"
                style={{ width: `calc(100% - var(--tab) * ${LAST})`, transform: `translate3d(${x}, 0, 0)`, backgroundColor: deck.tone }}
              >
                <button
                  type="button"
                  onClick={() => open(i)}
                  aria-expanded={on}
                  aria-controls={`dek-${deck.key}`}
                  className="group relative h-full w-[var(--tab)] shrink-0 border-l border-white/15"
                >
                  <span className="absolute inset-0 bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="wide absolute bottom-8 left-1/2 origin-center -translate-x-1/2 rotate-180 whitespace-nowrap text-[clamp(1.35rem,1.9vw,1.85rem)] [writing-mode:vertical-rl]">
                    {deck.name}
                  </span>
                </button>

                <div
                  id={`dek-${deck.key}`}
                  aria-hidden={!on}
                  inert={!on}
                  className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]"
                >
                  <div
                    className={`flex flex-col justify-between gap-8 p-[clamp(1.75rem,3.4vw,3.5rem)] transition-[opacity,transform] duration-700 ease-hoist ${
                      on ? 'translate-y-0 opacity-100 delay-200' : 'translate-y-8 opacity-0'
                    }`}
                  >
                    <div>
                      <h3 className="wide text-[clamp(2rem,3.55vw,3.7rem)] leading-none">{deck.name}</h3>
                      <p className="mt-5 max-w-[26rem] text-lg leading-relaxed text-sky-100">{deck.tasks}</p>
                    </div>
                    <div>
                      <div className="flex flex-col gap-3">
                        <Bubble who="guest" name={deck.speaker} className="!max-w-[min(17rem,100%)]">{deck.guest}</Bubble>
                        <Bubble who="crew" className="!max-w-[min(20rem,100%)] self-end !bg-white !text-signal [&_figcaption]:!text-ink-3">
                          {deck.crew}
                        </Bubble>
                      </div>
                      <Link href="#paket" className="btn mt-8">
                        Latihan di {deck.tests}
                      </Link>
                    </div>
                  </div>
                  <div className="relative overflow-hidden">
                    <div className={`absolute inset-0 transition-transform duration-[1400ms] ease-hoist ${on ? 'scale-100' : 'scale-[1.14]'}`}>
                      <DepartmentArt department={deck.key} label={PHOTOS[deck.key].alt} className="h-full" sizes="50vw" />
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Layar kecil: kartu yang saling menutup saat digulir. */}
      <ul data-tone="dark" className="page-x space-y-4 pb-20 text-white lg:hidden">
        {DECKS.map((deck, i) => (
          <li
            key={deck.key}
            className="sticky overflow-hidden rounded-window"
            style={{ top: `calc(var(--nav-h) + ${0.75 + i * 0.55}rem)`, backgroundColor: deck.tone }}
          >
            <DepartmentArt department={deck.key} label={PHOTOS[deck.key].alt} className="aspect-[16/10]" sizes="100vw" />
            <div className="p-5 pb-6">
              <h3 className="wide text-[1.7rem]">{deck.name}</h3>
              <p className="mt-2 text-sky-100">{deck.tasks}</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Bubble who="guest" name={deck.speaker} className="!max-w-[min(17rem,100%)]">{deck.guest}</Bubble>
                <Bubble who="crew" className="self-end !bg-white !text-signal [&_figcaption]:!text-ink-3">
                  {deck.crew}
                </Bubble>
              </div>
              <Link href="#paket" className="btn btn-sm mt-5">
                Latihan di {deck.tests}
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
