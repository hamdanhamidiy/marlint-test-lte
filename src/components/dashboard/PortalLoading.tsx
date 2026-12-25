import React from 'react';
import Image from 'next/image';
import sisi from '../../../public/images/3d/kapal-sisi.webp';

/** Layar tunggu portal: kapal kecil dengan laut yang bergerak di bawahnya. */
export default function PortalLoading({ label = 'Memuat portal…' }: { label?: string }) {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-6 bg-fog text-hull" role="status">
      <SeaWindow />
      <p className="font-medium">{label}</p>
    </div>
  );
}

export function SeaWindow({ className = 'h-28 w-44' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden rounded-2xl bg-signal ${className}`}>
      <span className="ship-bob absolute inset-x-[4%] bottom-[9%] block aspect-[1/0.42]">
        <Image src={sisi} alt="" fill sizes="180px" loading="eager" className="object-contain" />
      </span>
      <SeaStrip className="bottom-0 h-[24%] text-signal-dark" drift="6s" />
    </span>
  );
}

/** Pita ombak yang bergeser tanpa sambungan: dua gelombang identik berdampingan. */
export function SeaStrip({ className = '', drift = '14s' }: { className?: string; drift?: string }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 block overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
        className="sea-drift absolute left-0 top-0 h-full w-[200%]"
        style={{ '--drift': drift } as React.CSSProperties}
      >
        <path
          fill="currentColor"
          d="M0 12c50-10 100-10 150 0s100 10 150 0 100-10 150 0 100 10 150 0 100-10 150 0 100 10 150 0 100-10 150 0 100 10 150 0V40H0z"
        />
      </svg>
    </span>
  );
}
