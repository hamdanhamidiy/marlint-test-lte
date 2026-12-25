import React from 'react';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

/** Siapa di balik simulasi ini. */
export default function About() {
  return (
    <section id="tentang" aria-labelledby="judul-tentang" className="bg-white">
      <div className="page-x mx-auto max-w-page pt-20 lg:pt-28">
        <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-12">
          <DepartmentArt
            department="briefing"
            label="Tiga kru hotel berdiskusi di koridor kapal"
            className="aspect-[16/10] rounded-window lg:col-span-7"
            sizes="(min-width: 1024px) 55vw, 100vw"
          />
          <div className="lg:col-span-5">
            <HoistText id="judul-tentang" className="wide text-display text-hull">
              Belajar di Pare, bekerja di laut.
            </HoistText>
            <p className="mt-6 max-w-[32rem] text-lead text-ink-2">
              LTE Cruise adalah tempat belajar bahasa Inggris dan perhotelan kapal pesiar di Kampung Inggris, Pare.
              Simulasi ini membantu Anda mengukur kesiapan sebelum wawancara agensi dan tes Marlins resmi.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
