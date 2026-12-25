import React from 'react';

/** Latar selebar layar untuk satu bagian portal, walau isinya tetap mengikuti lebar halaman. */
export default function Bleed({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 ${className}`}>
      {children}
    </div>
  );
}
