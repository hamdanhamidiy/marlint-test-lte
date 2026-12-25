'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Hoist from '@/components/scene/Hoist';
import { readAloud, toSignalText } from '@/lib/signals';

interface HeroProps {
  ctaHref: string;
  ctaLabel: string;
}

const DEFAULT_TEXT = 'MARLINS';

export default function Hero({ ctaHref, ctaLabel }: HeroProps) {
  const [name, setName] = useState('');
  const spelled = useMemo(() => toSignalText(name) || DEFAULT_TEXT, [name]);

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-sky-200"
      style={{
        backgroundImage:
          'linear-gradient(180deg, rgb(var(--sky-400)) 0%, rgb(var(--sky-300)) 26%, rgb(var(--sky-200)) 62%, rgb(var(--sky-100)) 100%)',
      }}
    >
      <div
        className="page-x mx-auto grid min-h-[100svh] max-w-page grid-rows-[minmax(18rem,1fr)_auto_auto_auto_auto] pb-9 pt-[5.25rem] [grid-template-areas:'flags''spell''title''text''cta'] lg:grid-cols-12 lg:grid-rows-[minmax(16rem,1fr)_auto_auto] lg:gap-x-8 lg:pb-11 lg:pt-24 lg:[grid-template-areas:'flags_flags_flags_flags_flags_flags_flags_flags_flags_flags_flags_flags''title_title_title_title_title_title_title_title_title_title_title_title''text_text_text_text_text_spell_spell_spell_spell_cta_cta_cta']"
      >
        <h1 className="wide pt-7 text-[17vw] font-bold leading-[0.9] tracking-[-0.042em] [grid-area:title] sm:text-hero lg:whitespace-nowrap lg:pt-3">
          <span className="hoist-line lg:inline-block lg:align-top" style={{ '--delay': '80ms' } as React.CSSProperties}>
            <span>Siap naik</span>
          </span>{' '}
          <span className="hoist-line lg:inline-block lg:align-top" style={{ '--delay': '170ms' } as React.CSSProperties}>
            <span>kapal?</span>
          </span>
        </h1>

        <p
          className="settle-in max-w-[34rem] pt-4 text-lead text-hull [grid-area:text] lg:pt-7"
          style={{ '--delay': '420ms' } as React.CSSProperties}
        >
          Uji dulu bahasa Inggris Anda lewat simulasi Marlins Test: 60 soal, hasilnya langsung
          dipetakan ke level CEFR.
        </p>

        <div
          className="settle-in flex flex-wrap items-center gap-x-7 gap-y-3 pt-6 [grid-area:cta] lg:justify-end lg:pt-7"
          style={{ '--delay': '520ms' } as React.CSSProperties}
        >
          <Link href={ctaHref} className="btn">
            {ctaLabel}
          </Link>
        </div>

        <form
          className="settle-in pt-4 [grid-area:spell] lg:pt-7"
          style={{ '--delay': '620ms' } as React.CSSProperties}
          onSubmit={(event) => event.preventDefault()}
        >
          <label htmlFor="eja-nama" className="block text-sm font-semibold">
            Eja nama Anda dengan bendera isyarat
          </label>
          <input
            id="eja-nama"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={24}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            enterKeyHint="done"
            placeholder="Ketik nama depan"
            aria-describedby="hasil-eja"
            className="semiwide mt-1 w-full max-w-[24rem] rounded-none border-0 border-b-2 border-hull bg-transparent py-2 text-xl font-semibold uppercase tracking-[-0.01em] text-hull placeholder:font-medium placeholder:normal-case placeholder:tracking-normal placeholder:text-hull/70 focus:border-signal focus:outline-none focus-visible:outline-none"
          />
          <p id="hasil-eja" aria-live="polite" className="mt-2 max-w-[26rem] text-sm text-hull">
            Dibaca: {readAloud(spelled)}
          </p>
        </form>

        <div className="min-h-0 [grid-area:flags]">
          <Hoist text={spelled} cols={7} colsMobile={4} className="h-full w-full" />
        </div>
      </div>
    </section>
  );
}
