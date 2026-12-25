import React from 'react';

/** Layar tunggu portal: kapal kecil di jendela kabin, laut bergerak di bawahnya. */
export default function PortalLoading({ label = 'Memuat portal…' }: { label?: string }) {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center gap-6 bg-fog text-hull" role="status">
      <SeaWindow />
      <p className="font-medium">{label}</p>
    </div>
  );
}

export function SeaWindow({ className = 'h-28 w-40' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden rounded-[2.25rem] bg-hull ${className}`}>
      <svg viewBox="0 0 80 44" className="ship-bob absolute left-1/2 top-[27%] w-[46%] -translate-x-1/2" fill="none">
        <path d="M34 6h10l2 9H32z" fill="#fff" />
        <path d="M33.4 9.5h11.4" stroke="rgb(var(--buoy))" strokeWidth="2.6" />
        <path d="M20 16h38l5 8H15z" fill="#fff" />
        <path d="M5 26h70l-9 14q-1 2-4 2H15q-4 0-5-3z" fill="#fff" />
        <path d="M20 32h36" stroke="rgb(var(--hull))" strokeWidth="2.4" strokeDasharray="3 5" strokeLinecap="round" />
      </svg>
      <SeaStrip className="bottom-0 h-[38%] text-signal" drift="7s" />
      <SeaStrip className="bottom-0 h-[28%] text-signal-soft opacity-80" drift="4.5s" />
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
