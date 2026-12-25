'use client';

import React from 'react';
import DotSea from '@/components/motion/DotSea';
import HoistText from '@/components/motion/HoistText';
import KeyCard from '@/components/three/KeyCard';
import ModelStage from '@/components/three/ModelStage';
import type { ModelKey } from '@/components/three/model';

interface AdminHeroProps {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Benda 3D di kanan, atau kartu kunci untuk halaman token. Tidak dimuat di ponsel. */
  art: ModelKey | 'kartu';
}

/** Kepala halaman admin: judul dan tombol di kiri, benda 3D di kanan. */
export default function AdminHero({ title, description, actions, art }: AdminHeroProps) {
  return (
    <section className="relative isolate grid overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-sky-100 sm:grid-cols-[1fr_15rem] [&_.btn-ghost]:[--btn-bg:#fff] lg:min-h-[17.5rem] lg:grid-cols-[1fr_26rem]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/2 text-sky-300">
        <DotSea />
      </div>
      <div className="flex flex-col justify-center p-6 sm:p-9 lg:px-12 lg:py-10">
        <HoistText as="h1" className="wide text-[clamp(2.2rem,4.2vw,3.9rem)] leading-[1.02] tracking-[-0.045em] text-hull">
          {title}
        </HoistText>
        {description && (
          <p className="settle-in mt-3 max-w-[32rem] text-lg leading-snug text-ink-2" style={{ '--delay': '160ms' } as React.CSSProperties}>
            {description}
          </p>
        )}
        {actions && (
          <div className="settle-in mt-6 flex flex-wrap items-center gap-3" style={{ '--delay': '240ms' } as React.CSSProperties}>
            {actions}
          </div>
        )}
      </div>
      <div className="relative hidden sm:block">
        <div className="absolute inset-0">
          {art === 'kartu' ? <KeyCard code="" state="idle" /> : <ModelStage model={art} label="Benda 3D, bisa diputar" />}
        </div>
      </div>
    </section>
  );
}
