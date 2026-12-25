import React from 'react';
import Image from 'next/image';
import { DEPARTMENT_OBJECT, OBJECTS, type ObjectKey, type Tone } from '@/lib/objects';
import { getPackage } from '@/lib/packages';

const STAGE: Record<Tone, string> = { blue: 'bg-signal', sky: 'bg-sky-200', navy: 'bg-hull' };

interface StagePanelProps {
  /** Objek 3D di sisi kanan, langsung atau lewat nomor paket. */
  object?: ObjectKey;
  number?: number;
  tone?: 'blue' | 'navy';
  className?: string;
  children: React.ReactNode;
}

/** Panel panggung: isi di kiri, satu objek 3D besar di kanan. Dipakai sebagai kepala halaman portal. */
export default function StagePanel({ object, number, tone = 'blue', className = '', children }: StagePanelProps) {
  const art = DEPARTMENT_OBJECT[getPackage(number ?? 1).department];
  const key = object ?? art.object;
  // Objek berwarna biru butuh panggung terang supaya siluetnya tetap terbaca.
  const stage = !object && art.tone !== tone ? STAGE[art.tone] : '';
  return (
    <section
      data-tone="dark"
      className={`relative grid overflow-hidden rounded-window text-white sm:grid-cols-[1fr_minmax(13rem,36%)] ${
        tone === 'blue' ? 'bg-signal' : 'bg-hull'
      } ${className}`}
    >
      <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-11">{children}</div>
      <div className={`relative order-first h-44 sm:order-none sm:h-auto ${stage}`}>
        <div className="object-in absolute inset-3 sm:inset-x-[2%] sm:inset-y-5">
          <Image src={OBJECTS[key]} alt="" aria-hidden="true" fill priority sizes="(min-width: 640px) 35vw, 60vw" className="object-contain" />
        </div>
      </div>
    </section>
  );
}
