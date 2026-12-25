import React from 'react';
import Image from 'next/image';
import { getPackage } from '@/lib/packages';
import { DEPARTMENT_OBJECT } from '@/lib/objects';
import { PHOTOS, type PhotoKey } from '@/lib/photos';
import ObjectArt from './ObjectArt';

interface DepartmentArtProps {
  /** Nomor paket: menampilkan objek 3D paket itu. */
  number?: number;
  /** Foto kru untuk satu departemen. */
  department?: PhotoKey;
  /** Teks alternatif. Tanpa label gambar dianggap hiasan. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  priority?: boolean;
  /** Foto membesar pelan saat induk `.group` disentuh kursor. */
  zoom?: boolean;
  children?: React.ReactNode;
}

/** Gambar satu paket ujian (objek 3D) atau satu departemen (foto kru). */
export default function DepartmentArt({
  number = 1,
  department,
  label,
  className = '',
  style,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  priority,
  zoom,
  children,
}: DepartmentArtProps) {
  if (!department) {
    const art = DEPARTMENT_OBJECT[getPackage(number).department];
    return (
      <ObjectArt object={art.object} tone={art.tone} label={label} className={className} sizes={sizes} priority={priority} zoom={zoom}>
        {children}
      </ObjectArt>
    );
  }

  const photo = PHOTOS[department];
  return (
    <div className={`relative overflow-hidden bg-sky-200 ${className}`} style={style}>
      <Image
        src={photo.src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${zoom ? 'transition-transform duration-[1.1s] ease-hoist group-hover:scale-[1.045]' : ''}`}
        style={{ objectPosition: photo.focus }}
      />
      {children}
    </div>
  );
}
