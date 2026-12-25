import React from 'react';
import Image from 'next/image';
import { OBJECTS, type ObjectKey, type Tone } from '@/lib/objects';

const TONES: Record<Tone, string> = {
  blue: 'bg-signal',
  sky: 'bg-sky-200',
  navy: 'bg-hull',
};

interface ObjectArtProps {
  object: ObjectKey;
  /** Warna panggung. Tanpa nilai, objek berdiri di latar halaman. */
  tone?: Tone;
  label?: string;
  className?: string;
  /** Jarak objek ke tepi panggung. */
  inset?: string;
  sizes?: string;
  priority?: boolean;
  /** Objek terangkat sedikit saat induk `.group` disentuh kursor. */
  zoom?: boolean;
  children?: React.ReactNode;
}

/** Satu objek 3D, di panggung warna polos atau tanpa latar. */
export default function ObjectArt({
  object,
  tone,
  label,
  className = '',
  inset = 'inset-[7%]',
  sizes = '(min-width: 1024px) 25vw, 60vw',
  priority,
  zoom,
  children,
}: ObjectArtProps) {
  return (
    <div className={`relative overflow-hidden ${tone ? TONES[tone] : ''} ${className}`}>
      <div className={`absolute ${inset} ${zoom ? 'transition-transform duration-500 ease-hoist group-hover:-translate-y-[3%] group-hover:scale-[1.04]' : ''}`}>
        <Image
          src={OBJECTS[object]}
          alt={label ?? ''}
          aria-hidden={label ? undefined : true}
          fill
          sizes={sizes}
          priority={priority}
          className="object-contain"
        />
      </div>
      {children}
    </div>
  );
}
