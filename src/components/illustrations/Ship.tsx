import React from 'react';
import Image from 'next/image';
import { SHIP } from '@/lib/photos';

interface ShipProps {
  sizes: string;
  label?: string;
  priority?: boolean;
  /** Bayangan di air. Gradien biasa, bukan `filter`, supaya murah saat kapal bergerak. */
  shadow?: 'light' | 'dark';
  className?: string;
}

/** Kapal pesiar asli dari udara, haluan ke kanan. Ukurannya mengikuti wadah. */
export default function Ship({ sizes, label, priority, shadow = 'light', className = '' }: ShipProps) {
  return (
    <span className={`absolute inset-0 block ${className}`}>
      <span
        aria-hidden="true"
        className={`absolute inset-x-[1%] bottom-[-34%] top-[24%] ${
          shadow === 'light'
            ? 'bg-[radial-gradient(closest-side,rgb(11_31_63/0.42),rgb(11_31_63/0.16)_62%,transparent)]'
            : 'bg-[radial-gradient(closest-side,rgb(2_8_22/0.95),rgb(2_8_22/0.45)_62%,transparent)]'
        }`}
      />
      <Image src={SHIP} alt={label ?? ''} aria-hidden={label ? undefined : true} fill sizes={sizes} priority={priority} loading={priority ? undefined : 'eager'} className="object-contain" />
    </span>
  );
}
