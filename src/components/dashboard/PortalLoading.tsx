import React from 'react';
import Ship from '@/components/illustrations/Ship';

/** Layar tunggu portal: kapal kecil di atas garis yang terus berjalan. */
export default function PortalLoading({ label }: { label?: string }) {
  return (
    <div className={`flex flex-col items-center justify-center text-hull ${label ? 'min-h-[60svh]' : 'min-h-[100svh] bg-white'}`} role="status">
      <span aria-hidden="true" className="apung relative block aspect-[2333/446] w-56" style={{ '--ayun': '4px', '--lama': '1.6s' } as React.CSSProperties}>
        <Ship sizes="224px" />
      </span>
      <span aria-hidden="true" className="mt-7 block h-[3px] w-56 overflow-hidden rounded-full bg-sky-100">
        <span className="muat-garis block h-full w-1/3 rounded-full bg-signal" />
      </span>
      <p className="mt-4 font-medium">{label ?? 'Memuat portal…'}</p>
    </div>
  );
}
