import React from 'react';
import Image from 'next/image';
import { getPackage } from '@/lib/packages';
import { PHOTOS, type PhotoKey } from '@/lib/photos';

interface DepartmentArtProps {
  /** Nomor paket: menampilkan foto departemen paket itu. */
  number?: number;
  /** Foto tertentu, mengalahkan `number`. */
  department?: PhotoKey;
  label?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Foto membesar halus saat induk `.group` disentuh kursor. */
  zoom?: boolean;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Foto kru atau kapal untuk satu paket ujian atau departemen. */
export default function DepartmentArt({
  number = 1,
  department,
  label,
  className = '',
  sizes = '(min-width: 1024px) 40vw, 100vw',
  priority,
  zoom,
  style,
  children,
}: DepartmentArtProps) {
  const photo = PHOTOS[department ?? getPackage(number).department];

  return (
    <div className={`relative overflow-hidden bg-sky-200 ${className}`} style={style}>
      <Image
        src={photo.src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        fill
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        className={`object-cover ${zoom ? 'transition-transform duration-[900ms] ease-hoist will-change-transform group-hover:scale-[1.07]' : ''}`}
        style={{ objectPosition: photo.focus }}
      />
      {children}
    </div>
  );
}
