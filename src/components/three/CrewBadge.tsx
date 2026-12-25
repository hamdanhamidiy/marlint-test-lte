'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Canvas3D from './Canvas3D';
import type { BadgeData, BadgeScene } from './badge';

interface CrewBadgeProps extends BadgeData {
  className?: string;
  /** Tombol "Balik kartu" untuk keyboard dan pembaca layar. */
  hint?: boolean;
}

/** Kartu kru peserta, tergantung di tali. Bisa ditarik, dilempar, dan dibalik. */
export default function CrewBadge({ className = '', hint = true, ...data }: CrewBadgeProps) {
  const scene = useRef<BadgeScene | null>(null);
  const [ready, setReady] = useState(false);
  const latest = useRef<BadgeData>(data);
  latest.current = data;
  const { name, role, level, levelName, photoUrl, seed } = data;

  useEffect(() => {
    scene.current?.update(latest.current);
  }, [name, role, level, levelName, photoUrl, seed]);

  const keep = useCallback((made: BadgeScene | null) => {
    scene.current = made;
    setReady(Boolean(made));
    made?.update(latest.current);
  }, []);

  return (
    <div className={`relative ${className}`}>
      <Canvas3D<BadgeScene>
        className="!absolute -inset-x-[clamp(1.25rem,3.4vw,3.25rem)] -bottom-14 top-0 !h-[calc(100%+3.5rem)] !w-[calc(100%+2*clamp(1.25rem,3.4vw,3.25rem))]"
        id="kartu-kru"
        label={`Kartu kru ${name}, ${role}, level ${level}`}
        onScene={keep}
        create={async (canvas) => {
          const { createBadge } = await import('./badge');
          return createBadge(canvas, latest.current);
        }}
        fallback={<FlatBadge {...data} />}
      />
      {hint && ready && (
        <button type="button" onClick={() => scene.current?.flip()} className="muncul btn btn-sm btn-white absolute -bottom-11 left-1/2 -translate-x-1/2 ring-1 ring-line">
          Balik kartu
        </button>
      )}
    </div>
  );
}

/** Versi datar untuk perangkat tanpa WebGL. */
function FlatBadge({ name, role, level, levelName }: BadgeData) {
  return (
    <div className="mx-auto mt-8 w-56 rounded-3xl bg-white p-5 shadow-[0_24px_50px_-26px_rgb(11_31_63/0.55)] ring-1 ring-line">
      <p className="text-sm font-semibold text-ink-2">Marlins Test</p>
      <p className="wide mt-4 text-2xl leading-tight text-hull">{name}</p>
      <p className="mt-1 text-sm text-ink-2">{role}</p>
      <p className="wide mt-5 rounded-2xl bg-signal px-4 py-3 text-4xl text-white">{level}</p>
      <p className="mt-2 text-sm text-ink-2">{levelName}</p>
    </div>
  );
}
