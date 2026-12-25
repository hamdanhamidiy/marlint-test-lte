import React from 'react';

interface WaveProps {
  className?: string;
  fill?: string;
  /** Dipertahankan untuk pemanggil lama; tidak dipakai. */
  length?: number;
  swell?: number;
  period?: number;
}

/** Garis ombak lembut di dasar panel. Statis, jadi aman untuk reduced motion. */
export default function Wave({ className = '', fill = 'rgb(var(--signal))' }: WaveProps) {
  return (
    <svg
      viewBox="0 0 1200 60"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 w-full ${className}`}
    >
      <path d="M0 24 C150 6 300 42 450 24 S750 6 900 24 S1150 40 1200 26 V60 H0 Z" fill={fill} opacity="0.35" />
      <path d="M0 36 C150 20 300 52 450 36 S750 20 900 36 S1150 50 1200 38 V60 H0 Z" fill={fill} />
    </svg>
  );
}
