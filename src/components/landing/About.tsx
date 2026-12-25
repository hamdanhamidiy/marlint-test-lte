'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { CEFR_SCALE, EXAM_FORMAT } from '@/lib/packages';

const FACTS = [
  { value: String(EXAM_FORMAT.questions), label: 'soal per paket, hasil langsung keluar setelah dikirim' },
  { value: String(EXAM_FORMAT.sections.length), label: 'bagian: grammar, vocabulary, waktu & angka, reading, listening' },
  { value: String(EXAM_FORMAT.passing), label: 'skor minimal untuk sertifikat ber-QR' },
];

/** Tentang LTE Cruise Kampung Inggris Pare, skala CEFR, dan cek sertifikat. */
export default function About() {
  const router = useRouter();
  const [code, setCode] = useState('');

  return (
    <section id="tentang" aria-labelledby="judul-tentang" className="bg-fog">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <DepartmentArt department="pare" label="Sepeda di sawah Kampung Inggris Pare" className="aspect-[8/5] rounded-3xl" />
          </div>
          <div className="lg:col-span-6 lg:pt-4">
            <HoistText id="judul-tentang" className="wide text-title text-hull">
              Dari Kampung Inggris Pare, untuk kru kapal pesiar dunia.
            </HoistText>
            <p className="mt-6 text-lead text-ink-2">
              LTE Cruise adalah tempat belajar bahasa Inggris dan perhotelan kapal pesiar di Kampung Inggris, Pare.
              Simulasi ini membantu Anda mengukur kesiapan sebelum wawancara agensi dan tes Marlins resmi.
            </p>
            <dl className="mt-10 grid gap-6 sm:grid-cols-3">
              {FACTS.map((fact) => (
                <div key={fact.label} className="border-t border-line pt-4">
                  <dt className="sr-only">{fact.label}</dt>
                  <dd>
                    <span className="wide block text-[2.75rem] leading-none text-hull">{fact.value}</span>
                    <span className="mt-2 block text-sm text-ink-2">{fact.label}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-20 grid gap-8 rounded-3xl bg-hull p-7 text-white sm:p-10 lg:mt-28 lg:grid-cols-12 lg:items-center lg:gap-12 lg:p-14" data-tone="dark">
          <div className="lg:col-span-7">
            <h3 className="wide text-[clamp(1.9rem,3vw,2.75rem)] leading-tight">Hasil langsung dalam level CEFR.</h3>
            <ol className="mt-6 flex flex-wrap gap-2" aria-label="Skala CEFR">
              {CEFR_SCALE.map((level) => (
                <li key={level.code} className="rounded-full bg-white/10 px-4 py-2 text-sm">
                  <strong className="font-semibold text-signal-soft">{level.code}</strong>{' '}
                  <span className="text-sky-200">{level.min}+</span>
                </li>
              ))}
            </ol>
          </div>
          <form
            className="lg:col-span-5"
            onSubmit={(event) => {
              event.preventDefault();
              const trimmed = code.trim();
              router.push(trimmed ? `/verify?code=${encodeURIComponent(trimmed)}` : '/verify');
            }}
          >
            <label htmlFor="cek-kode" className="text-sm font-semibold text-sky-200">
              Agensi bisa mengecek sertifikat tanpa login
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id="cek-kode"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="LTE-MAR-01-2026-…"
                autoComplete="off"
                className="min-h-[52px] flex-1 rounded-full border border-white/25 bg-white/10 px-5 text-white placeholder:text-sky-300 focus:border-signal-soft focus:outline-none"
              />
              <button type="submit" className="btn btn-white">
                Cek sertifikat
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
