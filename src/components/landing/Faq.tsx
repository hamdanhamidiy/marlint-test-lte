'use client';

import React, { useState } from 'react';
import HoistText from '@/components/motion/HoistText';
import SignalFlag from '@/components/signal/SignalFlag';
import { SIGNAL_MEANINGS } from '@/lib/signals';

const ITEMS = [
  {
    q: 'Apakah saya bisa mencoba tanpa membayar?',
    a: 'Bisa. Setelah mendaftar, Test 1 dengan 60 soal lengkap langsung terbuka tanpa biaya.',
  },
  {
    q: 'Berapa skor minimal untuk mendapat sertifikat?',
    a: '70 dari 100. Begitu skor Anda mencapai 70, sertifikat digital terbit otomatis dengan nomor dan kode QR.',
  },
  {
    q: 'Bagaimana cara membuka Test 2 sampai 10?',
    a: 'Bayar lewat QRIS di portal siswa, atau masukkan kode token dari LTE Cruise Training Center.',
  },
  {
    q: 'Berapa kali audio listening bisa diputar?',
    a: 'Tiga kali untuk tiap soal. Siapkan earphone dan tempat yang tenang sebelum mulai.',
  },
  {
    q: 'Bagaimana agensi memeriksa sertifikat saya?',
    a: 'Agensi memindai QR di lembar sertifikat atau mengetik nomornya di halaman Cek sertifikat. Tidak perlu masuk akun.',
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="tanya" className="bg-fog">
      <div className="page-x mx-auto grid max-w-page gap-x-8 gap-y-14 py-24 lg:grid-cols-12 lg:py-40">
        <div className="lg:col-span-5">
          <HoistText className="wide text-display font-bold">Butuh pandu?</HoistText>
          <div className="mt-8 flex items-center gap-5">
            <SignalFlag code="G" className="h-16 w-auto shrink-0" />
            <p className="max-w-[19rem] text-base leading-snug text-ink-2">
              Kapal yang mengibarkan bendera Golf sedang berkata: “{SIGNAL_MEANINGS.G.id}”
            </p>
          </div>
        </div>

        <ul className="border-t border-hull/25 lg:col-span-7">
          {ITEMS.map((item, i) => {
            const on = open === i;
            return (
              <li key={item.q} className="border-b border-hull/25">
                <h3 className="font-normal tracking-normal">
                  <button
                    type="button"
                    onClick={() => setOpen(on ? null : i)}
                    aria-expanded={on}
                    aria-controls={`jawaban-${i}`}
                    id={`tanya-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left lg:py-7"
                  >
                    <span className="semiwide text-xl font-semibold leading-snug tracking-[-0.018em] lg:text-2xl">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-4 shrink-0 bg-signal transition-[width,background-color] duration-500 ease-hoist ${
                        on ? 'w-12' : 'w-6 group-hover:w-9'
                      }`}
                      style={{ clipPath: 'polygon(0 0, 100% 0, calc(100% - 7px) 50%, 100% 100%, 0 100%)' }}
                    />
                  </button>
                </h3>
                <div
                  id={`jawaban-${i}`}
                  role="region"
                  aria-labelledby={`tanya-${i}`}
                  className={`grid transition-[grid-template-rows,visibility] duration-500 ease-hoist ${
                    on ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[40rem] pb-8 text-lg leading-relaxed text-ink-2">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
