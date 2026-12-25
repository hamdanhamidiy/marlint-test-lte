import React from 'react';
import SignalFlag from './SignalFlag';

/** Level CEFR sebagai bendera: huruf, lalu panji angkanya. */
export default function LevelFlags({ level, className = 'h-10 w-auto' }: { level: string; className?: string }) {
  const letter = level.charAt(0).toUpperCase();
  const digit = level.match(/\d/)?.[0];
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5" aria-hidden="true">
      {/[A-C]/.test(letter) && <SignalFlag code={letter} className={className} />}
      {digit && <SignalFlag code={digit} className={className} />}
    </span>
  );
}
