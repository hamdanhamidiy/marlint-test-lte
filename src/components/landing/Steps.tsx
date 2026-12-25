import React from 'react';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import ObjectArt from '@/components/illustrations/ObjectArt';
import type { ObjectKey } from '@/lib/objects';
import { EXAM_FORMAT } from '@/lib/packages';

const STEPS: Array<{ object: ObjectKey; title: string; body: string }> = [
  {
    object: 'clipboard',
    title: 'Daftar, lalu buka Test 1',
    body: 'Cukup nama dan email. Test 1 langsung terbuka tanpa biaya.',
  },
  {
    object: 'headphones',
    title: `Kerjakan ${EXAM_FORMAT.questions} soal`,
    body: 'Grammar, vocabulary, waktu dan angka, reading, dan listening. Siapkan earphone.',
  },
  {
    object: 'medal',
    title: 'Terima hasilnya',
    body: `Skor dan level CEFR keluar saat itu juga. Mulai skor ${EXAM_FORMAT.passing}, sertifikat ber-QR terbit.`,
  },
];

/** Tiga langkah yang memang berurutan, naik mengikuti satu rute. */
export default function Steps() {
  return (
    <section id="cara" aria-labelledby="judul-cara" className="bg-white">
      <div className="page-x mx-auto max-w-page pb-20 pt-16 lg:pb-28 lg:pt-24">
        <HoistText id="judul-cara" className="wide max-w-[34rem] text-display text-hull">
          Dari daftar sampai sertifikat, tiga langkah.
        </HoistText>

        <div className="relative mt-12 lg:mt-4">
          <svg
            aria-hidden="true"
            viewBox="0 0 1200 300"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 hidden h-[19rem] w-full text-sky-300 lg:block"
          >
            <path d="M0 292C180 292 210 232 400 214S640 150 800 128 1010 52 1200 8" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <Reveal as="ol" group className="relative grid gap-12 lg:grid-cols-3 lg:gap-10">
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                className="grid grid-cols-[7.5rem_1fr] items-center gap-6 lg:block lg:pt-[var(--lift)]"
                style={{ '--lift': `${9 - i * 4.5}rem` } as React.CSSProperties}
              >
                <ObjectArt object={step.object} inset="inset-0" className="aspect-square w-full lg:w-[15.5rem]" sizes="(min-width: 1024px) 250px, 120px" />
                <div className="lg:mt-5">
                  <h3 className="flex items-baseline gap-3 text-xl font-semibold tracking-[-0.02em] text-hull lg:text-2xl">
                    <span className="font-data text-signal">{i + 1}</span>
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[22rem] text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
