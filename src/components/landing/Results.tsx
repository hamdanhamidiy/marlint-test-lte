'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import { CEFR_SCALE, EXAM_FORMAT, levelForScore } from '@/lib/packages';

/** Apa yang bisa Anda lakukan di kapal dengan level itu. */
const CAN_DO: Record<string, string> = {
  A2: 'Mengerti instruksi pendek dan menyapa tamu.',
  B1: 'Menjawab pertanyaan rutin dan membuat laporan singkat.',
  'B1+': 'Melayani tamu dengan lancar di departemen sendiri.',
  B2: 'Menangani keluhan dan berkoordinasi antar departemen.',
  C1: 'Memimpin tim internasional dan situasi mendesak.',
  C2: 'Berbicara setara penutur mahir di segala situasi.',
};

/** Geser skornya, lihat level dan sertifikat yang keluar. */
export default function Results() {
  const router = useRouter();
  const [score, setScore] = useState(78);
  const [code, setCode] = useState('');
  const level = levelForScore(score);
  const passed = score >= EXAM_FORMAT.passing;

  return (
    <section id="hasil" aria-labelledby="judul-hasil" className="bg-fog">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid items-center gap-x-16 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <HoistText id="judul-hasil" className="wide text-display text-hull">
              Geser skornya, lihat hasilnya.
            </HoistText>
            <p className="mt-6 max-w-[28rem] text-lead text-ink-2">
              Skor 0 sampai 100 langsung diterjemahkan ke level CEFR. Mulai skor {EXAM_FORMAT.passing}, sertifikat
              ber-QR terbit otomatis.
            </p>

            <div className="mt-10">
              <div className="flex items-end justify-between gap-6">
                <p aria-hidden="true" className="font-data wide text-[clamp(4.5rem,8vw,7.5rem)] leading-[0.85] text-hull">
                  {score}
                </p>
                <p key={level.code} className="settle-in pb-1 text-right">
                  <span className="wide block text-[2rem] leading-none text-signal">{level.code}</span>
                  <span className="mt-1 block text-sm text-ink-2">{level.name}</span>
                </p>
              </div>
              <label htmlFor="geser-skor" className="sr-only">
                Skor contoh
              </label>
              <input
                id="geser-skor"
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(event) => setScore(Number(event.target.value))}
                aria-valuetext={`Skor ${score}, level ${level.code}, ${passed ? 'lulus' : 'belum lulus'}`}
                className="tide-range mt-4 w-full"
                style={{ '--fill': `${score}%` } as React.CSSProperties}
              />
              <div aria-hidden="true" className="relative h-6 text-sm text-ink-3">
                {CEFR_SCALE.map((item) => (
                  <span
                    key={item.code}
                    className={`absolute transition-colors duration-300 ${item.min === 0 ? '' : '-translate-x-1/2'} ${
                      item.code === level.code ? 'font-semibold text-hull' : ''
                    }`}
                    style={{ left: `${item.min}%` }}
                  >
                    {item.code}
                  </span>
                ))}
              </div>
              <p className="mt-6 min-h-[3.2rem] max-w-[26rem] text-lg text-hull">{CAN_DO[level.code]}</p>
            </div>
          </div>

          <Reveal className="lg:col-span-7">
            <div className="relative">
              <div
                className={`overflow-hidden rounded-xl bg-white shadow-[0_40px_80px_-40px_rgba(10,30,56,0.45)] transition-[transform,filter,opacity] duration-700 ease-hoist ${
                  passed ? 'rotate-[-1.2deg]' : 'translate-y-3 scale-[0.97] opacity-60 grayscale'
                }`}
              >
                <CertificateSheet
                  sample
                  name="Nama Peserta"
                  assessment="Test 1: Cruise Hospitality & Maritime English"
                  score={score}
                  level={level.code}
                  issued="25 December 2026"
                  number="LTE-MAR-01-2026-CONTOH"
                  verifyUrl="https://marlint-test-lte-eight.vercel.app/verify"
                />
              </div>
              <p
                role="status"
                className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-hull px-6 py-3 font-semibold text-white transition-[opacity,transform] duration-500 ease-hoist ${
                  passed ? 'scale-90 opacity-0' : 'opacity-100'
                }`}
              >
                {passed ? '' : `Kurang ${EXAM_FORMAT.passing - score} poin untuk sertifikat`}
              </p>
            </div>

            <form
              className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={(event) => {
                event.preventDefault();
                const trimmed = code.trim();
                router.push(trimmed ? `/verify?code=${encodeURIComponent(trimmed)}` : '/verify');
              }}
            >
              <div className="flex-1">
                <label htmlFor="cek-kode" className="block text-[0.98rem] font-semibold text-hull">
                  Untuk agensi: cek nomor sertifikat, tanpa login
                </label>
                <input
                  id="cek-kode"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="LTE-MAR-01-2026-…"
                  autoComplete="off"
                  className="field mt-2"
                />
              </div>
              <button type="submit" className="btn btn-hull">
                Cek sertifikat
              </button>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
