import React from 'react';

interface SeaLayerProps {
  className?: string;
  /** Warna isi, biasanya CSS variable supaya bisa berganti mengikuti waktu. */
  fill: string;
  /** Tinggi puncak ombak dalam piksel. */
  swell?: number;
  /** Panjang satu ombak dalam piksel. */
  length?: number;
  /** Lama satu putaran gerak, dalam detik. */
  period?: number;
  reverse?: boolean;
  still?: boolean;
}

/** Satu lapis laut: ombak berulang yang bergeser mendatar tanpa sambungan. */
export default function SeaLayer({
  className = '',
  fill,
  swell = 9,
  length = 180,
  period = 9,
  reverse,
  still,
}: SeaLayerProps) {
  const half = length / 2;
  const top = swell + 1;
  const d = `M0 ${top} Q ${half / 2} ${top - swell * 2} ${half} ${top} T ${length} ${top} V 40 H 0 Z`;
  const tile = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${length}' height='${top * 2}' viewBox='0 0 ${length} ${top * 2}'><path d='${d}'/></svg>`
  )}")`;

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 overflow-hidden ${className}`}>
      <div
        className="absolute inset-y-0"
        style={{
          left: -length,
          right: -length,
          background: fill,
          WebkitMaskImage: `${tile}, linear-gradient(#000, #000)`,
          maskImage: `${tile}, linear-gradient(#000, #000)`,
          WebkitMaskRepeat: 'repeat-x, no-repeat',
          maskRepeat: 'repeat-x, no-repeat',
          WebkitMaskSize: `${length}px ${top * 2}px, 100% calc(100% - ${top * 2 - 1}px)`,
          maskSize: `${length}px ${top * 2}px, 100% calc(100% - ${top * 2 - 1}px)`,
          WebkitMaskPosition: `0 0, 0 ${top * 2 - 1}px`,
          maskPosition: `0 0, 0 ${top * 2 - 1}px`,
          animation: still ? undefined : `sea-drift ${period}s linear infinite ${reverse ? 'reverse' : ''}`,
          ['--sea-length' as string]: `${length}px`,
        }}
      />
    </div>
  );
}
