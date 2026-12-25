import React from 'react';
import SignalFlag from './SignalFlag';

/** Nomor yang dieja dengan panji angka isyarat. */
export default function Pennants({ number, className }: { number: number; className?: string }) {
  return (
    <span className="inline-flex shrink-0 gap-1" aria-hidden="true">
      {String(number)
        .split('')
        .map((digit, i) => (
          <SignalFlag key={i} code={digit} className={className} />
        ))}
    </span>
  );
}
