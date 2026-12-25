import React from 'react';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import CountUp from '@/components/motion/CountUp';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { EXAM_FORMAT } from '@/lib/packages';

const FACTS = [
  { value: EXAM_FORMAT.questions, label: 'soal di setiap paket' },
  { value: EXAM_FORMAT.sections.length, label: 'bagian, dari grammar sampai listening' },
  { value: EXAM_FORMAT.passing, label: 'skor minimal untuk sertifikat' },
];

/** Siapa di balik simulasi ini. */
export default function About() {
  return (
    <section id="tentang" aria-labelledby="judul-tentang" className="bg-white">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid items-end gap-x-16 gap-y-12 lg:grid-cols-12">
          <Reveal kind="window" className="lg:col-span-5">
            <DepartmentArt
              department="bow"
              label="Dek kapal pesiar dan laut toska berbuih, dilihat dari atas"
              className="aspect-[4/5] rounded-window"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </Reveal>
          <div className="lg:col-span-7 lg:pb-4">
            <HoistText id="judul-tentang" className="wide text-display text-hull">
              Belajarnya di Kampung Inggris, kerjanya di laut.
            </HoistText>
            <p className="mt-8 max-w-[36rem] text-lead text-ink-2">
              LTE Cruise adalah tempat belajar bahasa Inggris dan perhotelan kapal pesiar di Kampung Inggris, Pare.
              Simulasi ini membantu Anda mengukur kesiapan sebelum wawancara agensi dan tes Marlins resmi.
            </p>
            <Reveal as="dl" group className="mt-14 grid grid-cols-1 gap-x-10 gap-y-8 border-t border-line pt-8 sm:grid-cols-3">
              {FACTS.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-3 max-w-[13rem] text-[0.98rem] leading-snug text-ink-2">{fact.label}</dt>
                  <dd className="wide text-[clamp(3.25rem,5vw,4.75rem)] leading-[0.85] text-hull">
                    <CountUp value={fact.value} />
                  </dd>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
