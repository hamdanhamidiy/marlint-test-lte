'use client';

import React from 'react';
import Link from 'next/link';
import { MarlintTest } from '@/lib/supabase/types';
import { formatPriceIDR } from '@/lib/utils';
import { getPackage } from '@/lib/packages';
import { NumberBadge } from '@/components/brand/Badges';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

interface AssessmentCardProps {
  test: MarlintTest;
  isUnlocked: boolean;
  className?: string;
}

/** Kartu satu paket ujian: kapalnya, topiknya, dan jalan masuknya. */
export default function AssessmentCard({ test, isUnlocked, className = '' }: AssessmentCardProps) {
  const pkg = getPackage(test.test_number);
  const href = isUnlocked ? `/student/test/${test.test_number}` : `/student/checkout/${test.test_number}`;

  return (
    <article className={`group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-colors hover:border-hull/40 ${className}`}>
      <DepartmentArt number={test.test_number} still className="aspect-[8/5] w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="flex items-center gap-2.5 text-sm font-semibold">
            <NumberBadge number={test.test_number} className="h-5 w-auto" />
            Test {test.test_number}
          </p>
          <p className={`font-data text-sm font-semibold ${isUnlocked ? 'text-pass' : 'text-hull'}`}>
            {test.is_free ? 'Gratis' : isUnlocked ? 'Terbuka' : formatPriceIDR(test.price)}
          </p>
        </div>
        <h3 className="semiwide mt-3 text-xl font-bold leading-tight tracking-[-0.02em]">
          <Link href={href} className="after:absolute after:inset-0 after:content-['']">
            {pkg.title}
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-snug text-ink-2">{pkg.summary}</p>
        <p
          aria-hidden="true"
          className={`mt-auto pt-5 text-sm font-semibold underline decoration-2 underline-offset-[6px] transition-[text-underline-offset] duration-300 group-hover:underline-offset-[9px] ${
            isUnlocked ? 'text-signal decoration-signal' : 'text-hull decoration-buoy'
          }`}
        >
          {isUnlocked ? `Buka Test ${test.test_number}` : 'Buka akses'}
        </p>
      </div>
    </article>
  );
}
