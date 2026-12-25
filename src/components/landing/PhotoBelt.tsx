import React from 'react';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import type { PhotoKey } from '@/lib/photos';

const PHOTOS: PhotoKey[] = [
  'housekeeping',
  'restaurant',
  'sea',
  'bar',
  'galley',
  'promenade',
  'front-office',
  'room-service',
  'safety',
  'linen',
  'kitchen',
  'hospitality',
];
const RING = [...PHOTOS, ...PHOTOS];

/**
 * Sabuk foto yang berputar di sekeliling silinder. Seluruhnya transform CSS:
 * kartu ditempatkan sekali, lalu hanya cincinnya yang berputar. Selembar bidang
 * gelap di tengah meredupkan sisi belakang.
 */
export default function PhotoBelt({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`sabuk-panggung relative overflow-hidden [--k:7.4rem] [perspective:1500px] sm:[--k:10rem] lg:[--k:clamp(10.5rem,13.4vw,14.5rem)] ${className}`}
      style={{ height: 'calc(var(--k) * 1.66)' }}
    >
      <div
        className="absolute left-1/2 top-1/2 h-0 w-0 [transform-style:preserve-3d]"
        // Jari-jari dari keliling: 24 kartu selebar k ditambah celah.
        style={{ '--r': `calc(var(--k) * ${((24 * 1.07) / (2 * Math.PI)).toFixed(3)})`, transform: 'translateZ(calc(var(--r) * -0.62)) rotateX(-5deg)' } as React.CSSProperties}
      >
        <div className="sabuk absolute">
          {RING.map((photo, i) => (
            <div
              key={i}
              className="absolute"
              style={{
                width: 'var(--k)',
                height: 'calc(var(--k) * 0.74)',
                left: 'calc(var(--k) * -0.5)',
                top: 'calc(var(--k) * -0.37)',
                transform: `rotateY(${(i * 360) / RING.length}deg) translateZ(var(--r))`,
              }}
            >
              <DepartmentArt department={photo} className="h-full w-full rounded-[0.85rem]" sizes="230px" />
            </div>
          ))}
        </div>
        <div
          className="absolute bg-hull/80"
          style={{ width: 'calc(var(--r) * 2.6)', height: 'calc(var(--k) * 2)', left: 'calc(var(--r) * -1.3)', top: 'calc(var(--k) * -1)' }}
        />
      </div>
    </div>
  );
}
