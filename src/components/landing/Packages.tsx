'use client';

import React from 'react';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { EXAM_FORMAT, PACKAGES } from '@/lib/packages';
import { usePublicTests } from '@/lib/usePublicTests';
import { formatPriceIDR } from '@/lib/utils';

interface PackagesProps {
  signedIn: boolean;
}

const hrefFor = (number: number, signedIn: boolean) => (signedIn ? `/student/test/${number}` : '/register');

/** Sepuluh paket di satu rak: dua baris berisi lima. */
export default function Packages({ signedIn }: PackagesProps) {
  const offers = usePublicTests();
  const visible = offers ? PACKAGES.filter((item) => offers.has(item.number)) : PACKAGES;

  return (
    <section id="paket" aria-labelledby="judul-paket" className="bg-white">
      <div className="page-x mx-auto max-w-page py-20 lg:py-28">
        <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-paket" className="wide text-display text-hull lg:col-span-7">
            Sepuluh paket, sesuai posisi yang Anda lamar.
          </HoistText>
          <p className="max-w-[30rem] text-lead text-ink-2 lg:col-span-5 lg:justify-self-end">
            Semuanya {EXAM_FORMAT.questions} soal dengan susunan yang sama. Test 1 gratis.
          </p>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 lg:mt-14 lg:grid-cols-5 lg:gap-x-5 lg:gap-y-11">
          {visible.map((item) => {
            const offer = offers?.get(item.number);
            const free = offer ? offer.is_free : item.number === 1;
            return (
              <li key={item.number} className="group relative">
                <DepartmentArt
                  number={item.number}
                  zoom
                  className="aspect-[1/1.12] rounded-window"
                  sizes="(min-width: 1024px) 18vw, (min-width: 768px) 30vw, 45vw"
                />
                <h3 className="mt-4 text-[1.0625rem] font-semibold leading-snug tracking-[-0.015em] text-hull lg:text-lg">
                  <Link href={hrefFor(item.number, signedIn)} className="after:absolute after:inset-0 after:rounded-window after:content-['']">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-1 text-sm text-ink-2">
                  Test {item.number}, level {item.level}
                </p>
                <p className={`font-data mt-1 text-[0.98rem] font-semibold ${free ? 'text-pass' : 'text-signal'}`}>
                  {free ? 'Gratis' : offer ? formatPriceIDR(offer.price) : ' '}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
