import React from 'react';
import { getPackage, type Department } from '@/lib/packages';

const ALT: Record<Department | 'pare', string> = {
  hospitality: 'Bel resepsionis dan jendela kapal pesiar',
  housekeeping: 'Tempat tidur kabin dengan handuk berbentuk angsa',
  galley: 'Topi chef dan wajan di galley kapal',
  restaurant: 'Tudung saji, gelas, dan alat makan di restoran kapal',
  bar: 'Koktail dan shaker di bar kapal',
  'front-office': 'Kartu kabin dan boarding pass di meja front office',
  safety: 'Pelampung dan tanda jalur evakuasi',
  service: 'Percakapan dengan tamu yang terselesaikan',
  hygiene: 'Tangan bersih dan daftar periksa sanitasi',
  final: 'Sertifikat dengan segel kelulusan',
  pare: 'Sepeda di sawah Kampung Inggris Pare dengan gunung di belakangnya',
};

export function departmentImage(department: Department | 'pare') {
  return { src: `/images/departments/${department}.svg`, alt: ALT[department] };
}

interface DepartmentArtProps {
  /** Nomor paket; ilustrasi mengikuti departemennya. */
  number?: number;
  department?: Department | 'pare';
  /** Teks alternatif. Tanpa label gambar dianggap hiasan. */
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Diterima demi kompatibilitas pemanggil lama; tidak dipakai. */
  night?: boolean;
  still?: boolean;
  children?: React.ReactNode;
}

/** Ilustrasi departemen hotel kapal pesiar (rasio 8:5). */
export default function DepartmentArt({ number = 1, department, label, className = '', style, children }: DepartmentArtProps) {
  const dept = department ?? getPackage(number).department;
  const image = departmentImage(dept);
  return (
    <div className={`relative overflow-hidden bg-sky-100 ${className}`} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        alt={label ?? ''}
        aria-hidden={label ? undefined : true}
        width={400}
        height={250}
        loading="lazy"
        decoding="async"
        className="block h-full w-full object-cover"
      />
      {children}
    </div>
  );
}
