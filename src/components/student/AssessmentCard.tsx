'use client';

import React from 'react';
import Link from 'next/link';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getPackage } from '@/lib/packages';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Arrow from '@/components/ui/Arrow';
import Tilt from '@/components/motion/Tilt';

interface AssessmentCardProps {
  test: MarlintTest;
  isUnlocked: boolean;
  /** Paket ini sudah lulus. */
  passed?: boolean;
  /** Kartu lebar dua kolom, dengan ringkasan yang selalu terlihat. */
  feature?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Satu paket ujian. Miring mengikuti kursor, dan ringkasannya naik dari bawah foto. */
export default function AssessmentCard({ test, isUnlocked, passed, feature, className = '', style }: AssessmentCardProps) {
  const pkg = getPackage(test.test_number);
  const href = isUnlocked ? `/student/test/${test.test_number}` : `/student/checkout/${test.test_number}`;
  const status = passed ? 'Sudah lulus' : test.is_free ? 'Gratis' : isUnlocked ? 'Terbuka' : formatPriceIDR(test.price);

  return (
    <article
      className={`group relative ${feature ? 'sm:col-span-2' : ''} ${className}`}
      style={style}
      data-cursor={isUnlocked ? `Buka Test ${test.test_number}` : 'Buka akses'}
    >
      <Tilt max={feature ? 3.5 : 6}>
        <DepartmentArt
          number={test.test_number}
          zoom
          className={`w-full rounded-window ${feature ? 'aspect-[4/3] sm:aspect-[2.06/1]' : 'aspect-[4/3] sm:aspect-square'}`}
          sizes={feature ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'}
        >
          <span
            className={`font-data absolute left-3.5 top-3.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold ${
              passed || isUnlocked ? 'text-pass' : 'text-hull'
            }`}
          >
            {status}
          </span>
          <span
            aria-hidden="true"
            className="absolute right-3.5 top-3.5 grid h-10 w-10 place-items-center rounded-full bg-white text-signal transition-colors duration-300 group-hover:bg-signal group-hover:text-white"
          >
            <Arrow to="up" />
          </span>
          <span
            className={`absolute inset-x-2.5 bottom-2.5 rounded-[1.1rem] bg-white p-4 text-[0.95rem] leading-snug text-ink-2 transition-transform duration-500 ease-hoist max-lg:hidden ${
              feature ? 'max-w-[24rem]' : 'translate-y-[118%] group-focus-within:translate-y-0 group-hover:translate-y-0'
            }`}
          >
            {pkg.summary}
          </span>
        </DepartmentArt>
      </Tilt>
      <div className="px-1 pt-4">
        <h3 className="text-xl font-semibold leading-tight tracking-[-0.024em] text-hull">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-window after:content-['']">
            {pkg.title}
            <span className="sr-only">{isUnlocked ? '' : ', buka akses'}</span>
          </Link>
        </h3>
        <p className="mt-1 text-sm text-ink-2">
          Test {test.test_number}, level {pkg.level}
        </p>
        <p className="mt-1.5 text-[0.95rem] leading-snug text-ink-2 lg:hidden">{pkg.summary}</p>
      </div>
    </article>
  );
}
