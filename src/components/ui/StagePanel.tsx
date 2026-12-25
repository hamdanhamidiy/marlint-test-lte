import React from 'react';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import type { PhotoKey } from '@/lib/photos';

interface StagePanelProps {
  /** Foto di sisi kanan, langsung atau lewat nomor paket. */
  photo?: PhotoKey;
  number?: number;
  tone?: 'blue' | 'navy';
  className?: string;
  children: React.ReactNode;
}

/** Kepala halaman portal: isi di kiri, satu foto besar di kanan. */
export default function StagePanel({ photo, number, tone = 'blue', className = '', children }: StagePanelProps) {
  return (
    <section
      data-tone="dark"
      className={`relative grid overflow-hidden rounded-window text-white sm:grid-cols-[1.15fr_1fr] ${tone === 'blue' ? 'bg-signal' : 'bg-hull'} ${className}`}
    >
      <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-12">{children}</div>
      <div className="relative order-first h-48 overflow-hidden sm:order-none sm:h-auto">
        <DepartmentArt department={photo} number={number} priority className="photo-in !absolute inset-0" sizes="(min-width: 640px) 45vw, 100vw" />
      </div>
    </section>
  );
}
