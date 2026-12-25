import React from 'react';

const PATHS = {
  right: 'M4 12h15M13 6l6 6-6 6',
  up: 'M7 17 17 7M8 7h9v9',
};

/** Panah yang bergeser keluar dan masuk lagi saat tombol atau `.group` disentuh kursor. */
export default function Arrow({ to = 'right', className = '' }: { to?: keyof typeof PATHS; className?: string }) {
  const svg = (key: string) => (
    <svg key={key} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[to]} />
    </svg>
  );
  return (
    <span aria-hidden="true" className={`arrow ${className}`}>
      {svg('a')}
      {svg('b')}
    </span>
  );
}
