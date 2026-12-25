import React from 'react';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import DotSea from '@/components/motion/DotSea';
import ModelStage from '@/components/three/ModelStage';
import type { ModelKey } from '@/components/three/model';
import type { PhotoKey } from '@/lib/photos';

interface StagePanelProps {
  /** Benda 3D di sisi kanan. */
  model?: ModelKey;
  modelLabel?: string;
  /** Foto di sisi kanan bila tidak memakai benda 3D, atau pengganti di perangkat tanpa WebGL. */
  photo?: PhotoKey;
  number?: number;
  tone?: 'sky' | 'blue' | 'navy';
  className?: string;
  children: React.ReactNode;
}

const TONES = {
  sky: { box: 'bg-sky-100 text-hull [&_.btn-ghost]:[--btn-bg:#fff]', sea: 'text-sky-300', dark: false },
  blue: { box: 'bg-signal text-white', sea: 'text-white/30', dark: true },
  navy: { box: 'bg-hull text-white', sea: 'text-signal-soft/70', dark: true },
};

/** Kepala halaman portal: isi di kiri, benda 3D di atas laut titik atau foto di kanan. */
export default function StagePanel({ model, modelLabel, photo, number, tone = 'sky', className = '', children }: StagePanelProps) {
  const look = TONES[tone];
  const picture = <DepartmentArt department={photo} number={number} priority className="photo-in !absolute inset-0" sizes="(min-width: 640px) 45vw, 100vw" />;
  return (
    <section
      data-tone={look.dark ? 'dark' : undefined}
      className={`relative isolate grid overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] sm:grid-cols-[1.12fr_1fr] ${look.box} ${className}`}
    >
      {model && (
        <div className={`absolute inset-x-0 bottom-0 -z-10 h-[46%] ${look.sea}`}>
          <DotSea />
        </div>
      )}
      <div className="relative z-10 flex flex-col justify-center p-6 pb-8 sm:p-9 lg:p-14">{children}</div>
      <div className={`relative order-first sm:order-none ${model ? 'h-60 sm:h-auto sm:min-h-[21rem]' : 'h-48 overflow-hidden sm:h-auto'}`}>
        {model ? (
          <div className="absolute inset-0">
            <ModelStage model={model} label={modelLabel ?? ''} fallback={picture} />
          </div>
        ) : (
          picture
        )}
      </div>
    </section>
  );
}
