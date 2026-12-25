'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Canvas3D from './Canvas3D';
import type { KeyCardScene, KeyState } from './keycard';

interface KeyCardProps {
  code: string;
  state: KeyState;
  className?: string;
}

/** Kartu kunci kabin yang menampilkan kode token saat diketik. */
export default function KeyCard({ code, state, className }: KeyCardProps) {
  const scene = useRef<KeyCardScene | null>(null);
  const latest = useRef({ code, state });
  latest.current = { code, state };

  useEffect(() => {
    scene.current?.update(code, state);
  }, [code, state]);

  const keep = useCallback((made: KeyCardScene | null) => {
    scene.current = made;
    made?.update(latest.current.code, latest.current.state);
  }, []);

  return (
    <Canvas3D<KeyCardScene>
      id="kartu-kunci"
      label="Kartu kunci paket ujian"
      className={className}
      onScene={keep}
      create={async (canvas) => {
        const { createKeyCard } = await import('./keycard');
        return createKeyCard(canvas);
      }}
      fallback={<FlatKey code={code} />}
    />
  );
}

/** Versi datar untuk perangkat tanpa WebGL. */
function FlatKey({ code }: { code: string }) {
  return (
    <div className="grid h-full place-items-center p-6">
      <div className="flex aspect-[1.58] w-full max-w-[25rem] flex-col justify-between rounded-[1.4rem] bg-signal p-6 text-white shadow-[0_30px_60px_-34px_rgb(11_31_63/0.8)]">
        <p className="font-semibold">Marlins Test</p>
        <p className="truncate text-[clamp(1.1rem,2.2vw,1.7rem)] font-semibold tracking-tight">{code || 'LTE-XXXX-XXXX-XXXX'}</p>
        <p className="text-sm text-sky-100">Kunci paket ujian</p>
      </div>
    </div>
  );
}
