import React from 'react';
import ShipArt from './ShipArt';
import SeaLayer from './Sea';
import { NIGHT_FROM, SEA, SKY, SUN } from './sky';

interface ShipSceneProps {
  /** Nomor paket ujian, 1 sampai 10. */
  number: number;
  className?: string;
  /** Teks pengganti untuk kapal. Kosongkan kalau hanya hiasan. */
  label?: string;
  /** Laut diam, dipakai kalau banyak adegan tampil sekaligus. */
  still?: boolean;
  /** Letak dan lebar kapal, misalnya `left-[40%] w-[56%]`. */
  shipClassName?: string;
  children?: React.ReactNode;
}

/** Satu kapal di laut dengan waktu hari sesuai nomor paketnya. */
export default function ShipScene({
  number,
  className = '',
  label,
  still,
  shipClassName = 'left-[5%] w-[90%]',
  children,
}: ShipSceneProps) {
  const index = number >= 1 && number <= 10 ? number : 1;
  const night = index >= NIGHT_FROM;
  const [left, top, glow] = SUN[index];

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: SKY[index] }}>
      <span
        aria-hidden="true"
        className="absolute aspect-square w-[9%] min-w-[1.5rem] max-w-[4.5rem] rounded-full"
        style={{ left: `${left}%`, top: `${top}%`, backgroundColor: glow }}
      />
      <div
        className={`absolute bottom-[12%] transition-transform duration-700 ease-hoist motion-safe:group-hover:translate-x-[3%] ${shipClassName}`}
      >
        <ShipArt number={index} night={night} label={label} className="block w-full" />
      </div>
      <SeaLayer className="bottom-0 h-[19%]" fill={SEA[index]} length={120} swell={4} period={8} still={still} />
      {children}
    </div>
  );
}
