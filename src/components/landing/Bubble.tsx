import React from 'react';

interface BubbleProps {
  /** `guest`: ucapan tamu. `crew`: ucapan kru, calon peserta tes. */
  who: 'guest' | 'crew';
  /** Nama pembicara, kalau bukan tamu. */
  name?: string;
  children: string;
  className?: string;
}

/** Percakapan tamu dan kru dalam bahasa Inggris, bahan utama Marlins Test. */
export default function Bubble({ who, name, children, className = '' }: BubbleProps) {
  const crew = who === 'crew';
  return (
    <figure
      className={`w-max max-w-[17rem] rounded-[1.35rem] px-4 py-3 text-left shadow-[0_18px_40px_-22px_rgb(11_31_63/0.5)] ${
        crew ? 'rounded-br-md bg-signal text-white' : 'rounded-bl-md border border-line bg-white text-hull'
      } ${className}`}
    >
      <figcaption className={`text-xs font-medium ${crew ? 'text-sky-100' : 'text-ink-3'}`}>{name ?? (crew ? 'Anda' : 'Tamu')}</figcaption>
      <blockquote lang="en" className="mt-0.5 text-[0.98rem] font-medium leading-snug">
        {children}
      </blockquote>
    </figure>
  );
}
