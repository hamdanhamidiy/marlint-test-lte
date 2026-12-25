'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import ShipSection, { DECKS, type DeckKey } from './ShipSection';
import { EXAM_FORMAT } from '@/lib/packages';

interface HeroProps {
  ctaHref: string;
  ctaLabel: string;
}

export default function Hero({ ctaHref, ctaLabel }: HeroProps) {
  const [active, setActive] = useState<DeckKey>('housekeeping');
  const deck = DECKS.find((item) => item.key === active) ?? DECKS[0];

  return (
    <section aria-labelledby="judul-utama" className="relative overflow-hidden bg-fog pt-28 lg:pt-36">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-signal-soft/10 blur-3xl" />

      <div className="page-x relative mx-auto max-w-page">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="settle-in inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink-2">
              <span className="h-2 w-2 rounded-full bg-signal-soft" aria-hidden="true" />
              LTE Cruise · Kampung Inggris Pare
            </p>
            <h1 id="judul-utama" className="wide mt-6 text-hero text-hull">
              <span className="hoist-line">
                <span>Bahasa Inggris</span>
              </span>
              <span className="hoist-line">
                <span style={{ '--delay': '90ms' } as React.CSSProperties}>
                  untuk hotel <em className="font-medium italic text-signal">terapung.</em>
                </span>
              </span>
            </h1>
          </div>
          <div className="settle-in lg:col-span-5 lg:pb-4" style={{ '--delay': '220ms' } as React.CSSProperties}>
            <p className="text-lead text-ink-2">
              Simulasi Marlins Test untuk kru departemen hotel kapal pesiar: housekeeping, galley, restoran, bar,
              dan front office. {EXAM_FORMAT.questions} soal, hasil langsung dalam level CEFR.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href={ctaHref} className="btn">
                {ctaLabel}
              </Link>
              <Link href="#departemen" className="btn btn-ghost">
                Lihat departemen
              </Link>
            </div>
          </div>
        </div>

        <div className="settle-in relative mt-14 lg:mt-20" style={{ '--delay': '320ms' } as React.CSSProperties}>
          <ShipSection active={active} onSelect={setActive} />

          {/* Di layar kecil label dek terlalu kecil, jadi pilihannya diulang sebagai tombol. */}
          <div role="group" aria-label="Pilih departemen" className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1 sm:hidden">
            {DECKS.map((item) => (
              <button
                key={item.key}
                type="button"
                aria-pressed={item.key === active}
                onClick={() => setActive(item.key)}
                className={`min-h-[44px] shrink-0 rounded-full border px-4 text-sm font-semibold ${
                  item.key === active ? 'border-signal bg-signal text-white' : 'border-line bg-white text-hull'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Kalimat contoh dari departemen yang dipilih. */}
          <div
            aria-live="polite"
            className="relative z-10 mx-auto mt-4 max-w-xl rounded-2xl border border-line bg-white p-5 shadow-[0_24px_48px_-28px_rgba(19,24,63,0.45)] sm:p-6 lg:absolute lg:-top-6 lg:right-0 lg:mt-0 lg:w-[22rem]"
          >
            <p className="text-sm font-semibold text-signal">{deck.deck}</p>
            <p lang="en" key={deck.key} className="settle-in wide mt-2 text-[1.6rem] leading-tight text-hull">
              “{deck.phrase}”
            </p>
            <p className="mt-3 hidden text-sm text-ink-2 sm:block">Arahkan atau ketuk dek lain di penampang kapal.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
