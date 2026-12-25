import React from 'react';
import { FLEET } from './ships';

interface ShipArtProps extends Omit<React.SVGProps<SVGSVGElement>, 'children'> {
  number: number;
  night?: boolean;
  /** Teks pengganti. Tanpa ini gambar dianggap hiasan. */
  label?: string;
}

/** Ilustrasi kapal untuk satu paket ujian. */
export default function ShipArt({ number, night, label, className = '', ...props }: ShipArtProps) {
  const ship = FLEET[number] ?? FLEET[1];
  const { Art, width } = ship;
  return (
    <svg
      viewBox={`0 0 ${width} 340`}
      className={`overflow-visible ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...props}
    >
      <Art night={night} />
    </svg>
  );
}
