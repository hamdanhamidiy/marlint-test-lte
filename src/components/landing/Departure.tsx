'use client';

import React from 'react';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import Hoist from '@/components/scene/Hoist';
import Logo from '@/components/brand/Logo';
import { SIGNAL_MEANINGS } from '@/lib/signals';

interface DepartureProps {
  ctaHref: string;
  ctaLabel: string;
  signedIn: boolean;
}

const LINKS = [
  { label: 'Bahasa di kapal', href: '/#kapal' },
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Paket ujian', href: '/#paket' },
  { label: 'Sertifikat', href: '/#sertifikat' },
  { label: 'Tanya jawab', href: '/#tanya' },
];

/** Penutup halaman: dua bendera UW, isyarat resmi untuk "selamat berlayar". */
export default function Departure({ ctaHref, ctaLabel, signedIn }: DepartureProps) {
  return (
    <footer data-cursor-tone="buoy" className="relative overflow-hidden bg-buoy text-hull">
      <div className="page-x mx-auto max-w-page pt-16 lg:pt-24">
        <div className="grid gap-x-8 lg:grid-cols-12">
          <Hoist
            text="UW"
            cols={2}
            detail={1.7}
            labels={false}
            className="h-[13rem] w-full sm:h-[22rem] lg:order-2 lg:col-span-7 lg:h-[30rem]"
            label="Bendera Uniform dan Whiskey"
          />
          <div className="flex flex-col justify-end pt-10 lg:order-1 lg:col-span-5 lg:pb-10 lg:pt-0">
            <p className="max-w-[24rem] text-lead">
              Uniform Whiskey dalam kode isyarat berarti “{SIGNAL_MEANINGS.UW.en}”
            </p>
            <div className="mt-8">
              <Link href={ctaHref} className="btn btn-hull">
                {ctaLabel}
              </Link>
            </div>
          </div>
        </div>

        <HoistText
          as="p"
          className="wide mt-12 text-[16.4vw] font-bold leading-[0.95] tracking-[-0.045em] sm:whitespace-nowrap sm:text-[clamp(3rem,9.45vw,11.4rem)] lg:mt-6"
        >
          Selamat berlayar.
        </HoistText>
      </div>

      <div className="page-x mx-auto mt-10 max-w-page lg:mt-14">
        <div className="flex flex-col gap-8 border-t border-hull/30 py-8 lg:flex-row lg:items-center lg:justify-between">
          <Logo subtitleText="LTE Cruise Training Center" />
          <nav aria-label="Tautan kaki halaman">
            <ul className="flex flex-wrap gap-x-7 gap-y-3 font-medium">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-quiet">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/verify" className="link-quiet">
                  Cek sertifikat
                </Link>
              </li>
              {!signedIn && (
                <li>
                  <Link href="/login" className="link-quiet">
                    Masuk
                  </Link>
                </li>
              )}
            </ul>
          </nav>
        </div>
        <p className="pb-8 text-sm">© {new Date().getFullYear()} LTE Cruise Training Center</p>
      </div>
    </footer>
  );
}
