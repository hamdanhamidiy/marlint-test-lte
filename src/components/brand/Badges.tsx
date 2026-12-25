import React from 'react';

/**
 * Lencana nomor paket. Tinggi diatur pemanggil lewat className (mis. `h-6`);
 * ukuran angka mengikuti tinggi lencana lewat container query.
 */
export function NumberBadge({ number, className = 'h-6' }: { number: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} inline-grid aspect-square shrink-0 place-items-center rounded-[28%] bg-hull text-white`}
      style={{ containerType: 'size' }}
    >
      <span className="font-data font-semibold leading-none" style={{ fontSize: '52cqh' }}>
        {String(number).padStart(2, '0')}
      </span>
    </span>
  );
}

/** Lencana level CEFR (A2, B1, B2, ...). */
export function LevelBadge({ level, className = 'h-10' }: { level: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`${className} inline-grid aspect-[1.35] shrink-0 place-items-center rounded-full border-2 border-signal-soft bg-white text-hull`}
      style={{ containerType: 'size' }}
    >
      <span className="font-display font-bold leading-none" style={{ fontSize: '50cqh' }}>
        {level}
      </span>
    </span>
  );
}

type MarkTone = 'yes' | 'no' | 'wait' | 'info';
const TONE: Record<string, MarkTone> = { C: 'yes', N: 'no', K: 'wait' };

/**
 * Penanda status bulat: centang (C), silang (N), menunggu (K), atau ikon info.
 * Menggantikan bendera isyarat lama; kode huruf tetap diterima.
 */
export function StatusMark({ code, label, className = 'h-12 w-12' }: { code: string; label?: string; className?: string }) {
  const tone = TONE[code.toUpperCase()] ?? 'info';
  const palette = {
    yes: 'bg-pass-wash text-pass',
    no: 'bg-fail-wash text-fail',
    wait: 'bg-sky-100 text-signal',
    info: 'bg-buoy-wash text-signal',
  }[tone];
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`${className.replace(/\bw-auto\b/, '')} inline-grid aspect-square shrink-0 place-items-center rounded-full ${palette}`}
    >
      <svg viewBox="0 0 24 24" className="h-1/2 w-1/2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        {tone === 'yes' && <path d="M5 12.5l4.5 4.5L19 7.5" />}
        {tone === 'no' && <path d="M6 6l12 12M18 6L6 18" />}
        {tone === 'wait' && <path d="M12 3a9 9 0 1 1-9 9" className="origin-center animate-spin [animation-duration:1.4s]" />}
        {tone === 'info' && (
          <>
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 11v5M12 7.5v.5" />
          </>
        )}
      </svg>
    </span>
  );
}
