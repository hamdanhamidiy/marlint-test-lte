'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { EXAM_FORMAT, PACKAGE_GROUPS, PACKAGES, type PackageInfo } from '@/lib/packages';
import { usePublicTests } from '@/lib/usePublicTests';
import { formatPriceIDR } from '@/lib/utils';

interface PackagesProps {
  signedIn: boolean;
}

const hrefFor = (number: number, signedIn: boolean) => (signedIn ? `/student/test/${number}` : '/register');

/** Katalog sepuluh paket: daftar baris yang bisa disaring per kelompok departemen. */
export default function Packages({ signedIn }: PackagesProps) {
  const offers = usePublicTests();
  const [group, setGroup] = useState<string>('semua');

  const visible = useMemo(() => {
    const active = offers ? PACKAGES.filter((item) => offers.has(item.number)) : PACKAGES;
    return group === 'semua' ? active : active.filter((item) => item.group === group);
  }, [offers, group]);

  return (
    <section id="paket" aria-labelledby="judul-paket" className="bg-white">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-paket" className="wide text-display text-hull lg:col-span-7">
            Sepuluh paket, dari kabin sampai ujian akhir.
          </HoistText>
          <p className="max-w-[34rem] text-lead text-ink-2 lg:col-span-5">
            Setiap paket berisi {EXAM_FORMAT.questions} soal dengan susunan seperti tes resmi. Mulai dari Test 1 yang
            gratis, lalu pilih paket sesuai posisi yang Anda lamar.
          </p>
        </div>

        <div role="group" aria-label="Saring paket" className="mt-12 flex flex-wrap gap-2">
          {PACKAGE_GROUPS.map((item) => {
            const on = item.key === group;
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={on}
                onClick={() => setGroup(item.key)}
                className={`min-h-[44px] rounded-full border px-5 text-sm font-semibold transition-colors duration-200 ${
                  on ? 'border-hull bg-hull text-white' : 'border-line bg-white text-hull hover:border-signal/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {visible.map((item) => (
            <PackageRow key={item.number} item={item} offers={offers} signedIn={signedIn} />
          ))}
          {visible.length === 0 && <li className="p-10 text-center text-ink-2">Belum ada paket aktif di kelompok ini.</li>}
        </ul>
      </div>
    </section>
  );
}

function PackageRow({
  item,
  offers,
  signedIn,
}: {
  item: PackageInfo;
  offers: ReturnType<typeof usePublicTests>;
  signedIn: boolean;
}) {
  const offer = offers?.get(item.number);
  const free = offer ? offer.is_free : item.number === 1;

  return (
    <li className="group grid grid-cols-[5.5rem_1fr] items-center gap-x-5 gap-y-4 p-4 transition-colors duration-200 hover:bg-sky-50 sm:grid-cols-[8.5rem_1fr_auto] sm:p-5 lg:grid-cols-[10rem_1fr_13rem_auto] lg:gap-x-8">
      <DepartmentArt number={item.number} className="aspect-[8/5] rounded-xl" />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-signal">
          Test {item.number}
          <span className="font-normal text-ink-3"> · {item.exam}</span>
        </p>
        <h3 className="mt-1 text-lg font-bold text-hull sm:text-xl">{item.title}</h3>
        <p className="mt-1 hidden text-[0.95rem] text-ink-2 sm:block">{item.summary}</p>
        <p className="mt-1 text-sm text-ink-3 lg:hidden">
          Level {item.level} · {item.roles}
        </p>
      </div>
      <div className="hidden text-sm lg:block">
        <p className="font-semibold text-hull">Level {item.level}</p>
        <p className="mt-0.5 text-ink-3">{item.roles}</p>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end sm:justify-center">
        {free ? (
          <span className="tag bg-pass-wash text-pass">Gratis</span>
        ) : (
          offer && <span className="font-data text-lg font-semibold text-hull">{formatPriceIDR(offer.price)}</span>
        )}
        <Link
          href={hrefFor(item.number, signedIn)}
          className={`btn btn-sm ${free ? '' : 'btn-ghost'}`}
          aria-label={`${free ? 'Kerjakan' : 'Lihat'} Test ${item.number}: ${item.title}`}
        >
          {free ? 'Kerjakan' : 'Lihat paket'}
        </Link>
      </div>
    </li>
  );
}
