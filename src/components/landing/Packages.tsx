'use client';

import React from 'react';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import Arrow from '@/components/ui/Arrow';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { EXAM_FORMAT, PACKAGES } from '@/lib/packages';
import { usePublicTests } from '@/lib/usePublicTests';
import { formatPriceIDR } from '@/lib/utils';

interface PackagesProps {
  signedIn: boolean;
}

const hrefFor = (number: number, signedIn: boolean) => (signedIn ? `/student/test/${number}` : '/register');

/** Sepuluh paket di satu rak foto. Ringkasannya naik saat kartunya disentuh kursor. */
export default function Packages({ signedIn }: PackagesProps) {
  const offers = usePublicTests();
  const visible = offers ? PACKAGES.filter((item) => offers.has(item.number)) : PACKAGES;

  return (
    <section id="paket" aria-labelledby="judul-paket" className="bg-white">
      <div className="page-x mx-auto max-w-page py-20 lg:py-32">
        <div className="grid gap-x-10 gap-y-5 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-paket" className="wide text-display text-hull lg:col-span-8">
            Sepuluh paket, sesuai posisi yang Anda lamar.
          </HoistText>
          <p className="max-w-[24rem] text-lead text-ink-2 lg:col-span-4 lg:justify-self-end">
            Semuanya {EXAM_FORMAT.questions} soal dengan susunan yang sama. Test 1 gratis.
          </p>
        </div>

        <Reveal as="ul" group className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-4 md:grid-cols-3 lg:mt-16 lg:grid-cols-5 lg:gap-x-4 lg:gap-y-11">
          {visible.map((item) => {
            const offer = offers?.get(item.number);
            const free = offer ? offer.is_free : item.number === 1;
            return (
              <li key={item.number} className="group relative" data-cursor={`Buka Test ${item.number}`}>
                <DepartmentArt number={item.number} zoom className="aspect-[4/5] rounded-window" sizes="(min-width: 1024px) 19vw, (min-width: 768px) 31vw, 46vw">
                  <span className="font-data absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-sm font-semibold text-hull">{item.number}</span>
                  <span aria-hidden="true" className="absolute right-3 top-3 hidden h-9 w-9 place-items-center rounded-full bg-white text-signal opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:grid">
                    <Arrow to="up" />
                  </span>
                  <span className="absolute inset-x-2 bottom-2 hidden translate-y-[115%] rounded-[1.05rem] bg-white p-3.5 text-sm leading-snug text-ink-2 transition-transform duration-500 ease-hoist group-focus-within:translate-y-0 group-hover:translate-y-0 lg:block">
                    {item.summary}
                  </span>
                </DepartmentArt>
                <h3 className="mt-4 text-[1.0625rem] font-semibold leading-snug tracking-[-0.018em] text-hull lg:text-lg">
                  <Link href={hrefFor(item.number, signedIn)} className="after:absolute after:inset-0 after:rounded-window after:content-['']">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-sm text-ink-2">
                  <span>Level {item.level}</span>
                  <span className={`font-data text-[0.98rem] font-semibold ${free ? 'text-pass' : 'text-signal'}`}>
                    {free ? 'Gratis' : offer ? formatPriceIDR(offer.price) : ' '}
                  </span>
                </p>
              </li>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
