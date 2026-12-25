import React from 'react';
import Image from 'next/image';
import { CREW, type CrewKey } from '@/lib/photos';

interface CrewCardProps {
  who: CrewKey;
  role: string;
  tone?: 'sky' | 'blue' | 'navy';
  className?: string;
  sizes?: string;
  priority?: boolean;
}

const TONES = { sky: 'bg-sky-200', blue: 'bg-signal', navy: 'bg-hull' };

/** Potret kru tanpa latar di kartu putih, dengan nama jabatannya. */
export default function CrewCard({ who, role, tone = 'sky', className = '', sizes = '200px', priority }: CrewCardProps) {
  const crew = CREW[who];
  return (
    <figure className={`rounded-[1.35rem] bg-white p-1.5 shadow-[0_22px_50px_-26px_rgb(11_31_63/0.55)] ring-1 ring-line ${className}`}>
      <div className={`relative aspect-[4/4.6] overflow-hidden rounded-[1.05rem] ${TONES[tone]}`}>
        <Image src={crew.src} alt={crew.alt} fill sizes={sizes} priority={priority} className="object-contain object-bottom px-[4%] pt-[8%]" />
      </div>
      <figcaption className="px-2 pb-1 pt-1.5 text-sm font-semibold text-hull">{role}</figcaption>
    </figure>
  );
}
