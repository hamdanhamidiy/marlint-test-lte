'use client';

import React, { useState } from 'react';
import HoistText from '@/components/motion/HoistText';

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
    q: 'Apakah ini tes Marlins resmi?',
    a: 'Bukan. Ini simulasi latihan dari LTE Cruise dengan format yang mengikuti tes Marlins (grammar, vocabulary, waktu dan angka, reading, listening). Tes resmi tetap diambil lewat penyelenggara Marlins.',
  },
  {
    q: 'Saya melamar housekeeping. Paket mana yang cocok?',
    a: 'Mulai dari Test 1 untuk dasar perhotelan, lalu Test 2 (housekeeping dan kabin), Test 7 (keselamatan), dan Test 10 sebagai simulasi akhir. Bagian departemen di atas menunjukkan paket untuk tiap posisi.',
  },
  {
    q: 'Bagaimana cara membuka Test 2 sampai 10?',
    a: 'Bayar lewat QRIS di portal siswa, atau masukkan kode token yang Anda terima dari LTE Cruise Kampung Inggris.',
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
    <section id="tanya" className="bg-white">
      <div className="page-x mx-auto grid max-w-page gap-x-8 gap-y-14 py-20 lg:grid-cols-12 lg:py-28">
        <div className="lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          <HoistText className="wide text-display text-hull">Yang sering ditanyakan.</HoistText>
          <p className="mt-6 max-w-[24rem] text-ink-2">
            Belum terjawab? Tanyakan ke admin LTE Cruise saat Anda membeli token atau mendaftar kelas.
          </p>
        </div>

        <ul className="border-t border-line lg:col-span-7">
          {ITEMS.map((item, i) => {
            const on = open === i;
            return (
              <li key={item.q} className="border-b border-line">
                <h3 className="font-normal tracking-normal">
                  <button
                    type="button"
                    onClick={() => setOpen(on ? null : i)}
                    aria-expanded={on}
                    aria-controls={`jawaban-${i}`}
                    id={`tanya-${i}`}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left lg:py-6"
                  >
                    <span className="text-lg font-semibold leading-snug tracking-[-0.012em] text-hull lg:text-xl">
                      {item.q}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                        on ? 'border-signal bg-signal text-white' : 'border-line text-hull group-hover:border-signal group-hover:text-signal'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M3 8h10" />
                        <path d="M8 3v10" className={`origin-center transition-transform duration-300 ${on ? 'scale-y-0' : ''}`} />
                      </svg>
                    </span>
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
