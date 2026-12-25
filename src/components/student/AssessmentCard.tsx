'use client';

import React from 'react';
import Link from 'next/link';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getPackage } from '@/lib/packages';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Arrow from '@/components/ui/Arrow';

interface AssessmentCardProps {
  test: MarlintTest;
  isUnlocked: boolean;
  /** Kartu penutup selebar baris, supaya tidak ada kartu menggantung sendirian. */
  feature?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** Satu paket ujian. Fotonya ikut pindah ke halaman paket saat dibuka. */
export default function AssessmentCard({ test, isUnlocked, feature, className = '', style }: AssessmentCardProps) {
  const pkg = getPackage(test.test_number);
  const href = isUnlocked ? `/student/test/${test.test_number}` : `/student/checkout/${test.test_number}`;

  return (
    <article className={`group relative flex flex-col ${feature ? 'xl:col-span-3' : ''} ${className}`} style={style}>
      <div className="relative">
        <DepartmentArt
          number={test.test_number}
          morph={`paket-${test.test_number}`}
          zoom
          className={`aspect-[4/3] w-full rounded-3xl ${feature ? 'xl:aspect-[3.4/1]' : ''}`}
          sizes={feature ? '(min-width: 768px) 80vw, 100vw' : '(min-width: 1280px) 26vw, (min-width: 768px) 45vw, 100vw'}
        />
        <p
          className={`font-data absolute left-3 top-3 rounded-full px-3.5 py-1.5 text-sm font-semibold ${
            isUnlocked ? 'bg-white text-pass' : 'bg-hull text-white'
          }`}
        >
          {test.is_free ? 'Gratis' : isUnlocked ? 'Terbuka' : formatPriceIDR(test.price)}
        </p>
      </div>
      <div className="flex items-start justify-between gap-4 px-1 pt-4">
        <div className="min-w-0">
          <p className="text-sm text-ink-3">
            Test {test.test_number}, level {pkg.level}
          </p>
          <h3 className="mt-0.5 text-xl font-semibold leading-tight tracking-[-0.022em] text-hull">
            <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl after:content-['']">
              {pkg.title}
              <span className="sr-only">{isUnlocked ? '' : ', buka akses'}</span>
            </Link>
          </h3>
          <p className="mt-1.5 text-[0.95rem] leading-snug text-ink-2">{pkg.summary}</p>
        </div>
        <span className="mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-hull transition-colors duration-300 group-hover:border-hull group-hover:bg-hull group-hover:text-white">
          <Arrow to="up" />
        </span>
      </div>
    </article>
  );
}
