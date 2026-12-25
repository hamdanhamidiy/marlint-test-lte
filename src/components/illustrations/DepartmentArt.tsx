import React, { ViewTransition } from 'react';
import Image from 'next/image';
import { getPackage } from '@/lib/packages';
import { PHOTOS, type PhotoKey } from '@/lib/photos';

export function departmentImage(department: PhotoKey) {
  const photo = PHOTOS[department];
  return { src: photo.src.src, alt: photo.alt };
}

interface DepartmentArtProps {
  /** Nomor paket; foto mengikuti departemennya. */
  number?: number;
  department?: PhotoKey;
  /** Teks alternatif. Tanpa label gambar dianggap hiasan. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  sizes?: string;
  priority?: boolean;
  /** Foto membesar pelan saat induk `.group` disentuh kursor. */
  zoom?: boolean;
  /** Nama bersama antar halaman: foto kartu berubah bentuk menjadi foto halaman tujuan. */
  morph?: string;
  children?: React.ReactNode;
}

/** Foto kru dan kapal untuk satu departemen hotel kapal pesiar. */
export default function DepartmentArt({
  number = 1,
  department,
  label,
  className = '',
  style,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  priority,
  zoom,
  morph,
  children,
}: DepartmentArtProps) {
  const photo = PHOTOS[department ?? getPackage(number).department];
  const frame = (
    <div className={`relative overflow-hidden bg-sky-200 ${className}`} style={style}>
      <Image
        src={photo.src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        fill
        sizes={sizes}
        placeholder="blur"
        priority={priority}
        className={`object-cover ${zoom ? 'transition-transform duration-[1.1s] ease-hoist group-hover:scale-[1.045]' : ''}`}
        style={{ objectPosition: photo.focus }}
      />
      {children}
    </div>
  );
  if (!morph) return frame;
  return (
    <ViewTransition name={morph} share="morph" default="none">
      {frame}
    </ViewTransition>
  );
}
