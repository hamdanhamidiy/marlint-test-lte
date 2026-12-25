'use client';

import React from 'react';
import Canvas3D from './Canvas3D';
import type { ModelKey, ModelScene } from './model';

interface ModelStageProps {
  model: ModelKey;
  label: string;
  className?: string;
  fallback?: React.ReactNode;
}

/** Benda 3D yang bisa diputar. Dipakai paling banyak satu di tiap halaman. */
export default function ModelStage({ model, label, className, fallback }: ModelStageProps) {
  return (
    <Canvas3D<ModelScene>
      id={model}
      label={label}
      className={className}
      fallback={fallback}
      create={async (canvas) => {
        const { createModel } = await import('./model');
        return createModel(canvas, model, () => {});
      }}
    />
  );
}
