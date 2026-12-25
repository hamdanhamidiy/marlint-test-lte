'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HoistText from '@/components/motion/HoistText';
import Reveal from '@/components/motion/Reveal';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import { PHOTOS } from '@/lib/photos';
import type { Department } from '@/lib/packages';

const TEAMS: Array<{
  key: Department;
  name: string;
  roles: string;
  tasks: string;
  phrase: string;
  tests: string;
}> = [
  {
    key: 'housekeeping',
    name: 'Housekeeping',
    roles: 'Cabin Steward, Housekeeping Attendant, Laundry',
    tasks: 'Merapikan kabin, turndown service, linen, dan menjawab permintaan tamu lewat telepon.',
    phrase: 'I’m sorry for the wait. I’ll bring two extra towels right away.',
    tests: 'Test 2',
  },
  {
    key: 'galley',
    name: 'Galley',
    roles: 'Commis Chef, Cook, Galley Utility',
    tasks: 'Membaca resep dan label alergen, ikut instruksi chef, dan menjaga suhu penyimpanan.',
    phrase: 'Yes, Chef. The sauce is ready and the label says “contains nuts”.',
    tests: 'Test 3 dan 9',
  },
  {
    key: 'restaurant',
    name: 'Restoran',
    roles: 'Waiter, Assistant Waiter, Buffet Attendant',
    tasks: 'Menyambut tamu, menjelaskan menu, mencatat pesanan, dan menangani alergi makanan.',
    phrase: 'Today’s special is grilled salmon. Do you have any allergies?',
    tests: 'Test 4',
  },
  {
    key: 'bar',
    name: 'Bar',
    roles: 'Bartender, Bar Waiter, Barista',
    tasks: 'Menawarkan minuman, paket minuman, dan menolak dengan sopan saat tamu sudah cukup.',
    phrase: 'Would you like to see our non-alcoholic cocktails as well?',
    tests: 'Test 5',
  },
  {
    key: 'front-office',
    name: 'Front office',
    roles: 'Guest Services, Receptionist, Shore Excursion',
    tasks: 'Check-in, kartu kabin, informasi pelabuhan, tagihan, dan keluhan tamu.',
    phrase: 'All aboard time in Phuket is 5:30 p.m. Please don’t be late.',
    tests: 'Test 6 dan 8',
  },
  {
    key: 'safety',
    name: 'Keselamatan',
    roles: 'Semua kru hotel',
    tasks: 'Muster drill, mengarahkan tamu ke titik kumpul, dan memahami pengumuman darurat.',
    phrase: 'Please put on your life jacket and follow me to station B.',
    tests: 'Test 7',
  },
];

/**
 * Enam departemen hotel kapal. Di layar lebar, jendela di kiri tetap diam dan
 * pemandangannya berganti mengikuti departemen yang sedang dibaca.
 */
export default function Departments() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = listRef.current?.children;
    if (!items) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.index));
        });
      },
      { rootMargin: '-48% 0px -48% 0px' }
    );
    Array.from(items).forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="departemen" aria-labelledby="judul-departemen" className="bg-fog">
      <div className="page-x mx-auto max-w-page py-24 lg:pb-40 lg:pt-36">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-departemen" className="wide text-display text-hull lg:col-span-8">
            Untuk kru hotel, bukan kru mesin.
          </HoistText>
          <p className="max-w-[30rem] text-lead text-ink-2 lg:col-span-4">
            Soalnya dari kabin, dapur, restoran, bar, dan meja resepsionis. Tidak ada istilah navigasi atau kamar mesin.
          </p>
        </div>

        <div className="mt-14 lg:mt-20 lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-24 h-[calc(100vh-8rem)] max-h-[46rem] overflow-hidden rounded-window bg-hull" data-tone="dark">
              {TEAMS.map((team, i) => (
                <Image
                  key={team.key}
                  src={PHOTOS[team.key].src}
                  alt={i === active ? PHOTOS[team.key].alt : ''}
                  aria-hidden={i !== active}
                  fill
                  sizes="(min-width: 1024px) 58vw, 1px"
                  className={`object-cover transition-[clip-path,transform] duration-[900ms] ease-swap ${
                    i <= active ? '[clip-path:inset(0_0_0_0)]' : '[clip-path:inset(100%_0_0_0)]'
                  } ${i === active ? 'scale-100' : 'scale-[1.06]'}`}
                  style={{ objectPosition: PHOTOS[team.key].focus, zIndex: i }}
                />
              ))}
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-1/2 bg-gradient-to-t from-hull-deep/85 to-transparent" />
              <p key={active} lang="en" className="settle-in wide absolute inset-x-8 bottom-8 z-10 max-w-[34rem] text-[clamp(1.5rem,2.3vw,2.25rem)] leading-[1.14] text-white">
                “{TEAMS[active].phrase}”
              </p>
              <div aria-hidden="true" className="absolute right-6 top-6 z-10 flex gap-1.5">
                {TEAMS.map((team, i) => (
                  <span
                    key={team.key}
                    className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ease-hoist ${
                      i === active ? 'w-7 bg-buoy' : 'w-1.5 bg-white/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <ol ref={listRef} className="space-y-14 lg:col-span-5 lg:space-y-0">
            {TEAMS.map((team, i) => (
              <li
                key={team.key}
                data-index={i}
                className={`flex flex-col justify-center transition-opacity duration-500 lg:min-h-[64vh] ${
                  i === active ? '' : 'lg:opacity-35'
                }`}
              >
                <Reveal kind="window" className="mb-6 lg:hidden">
                  <DepartmentArt department={team.key} label={PHOTOS[team.key].alt} className="aspect-[4/3] rounded-window" sizes="100vw" />
                </Reveal>
                <h3 className="wide text-[clamp(2.1rem,3.8vw,3.75rem)] leading-none text-hull">{team.name}</h3>
                <p className="mt-5 max-w-[28rem] text-lg leading-relaxed text-ink-2">{team.tasks}</p>
                <p lang="en" className="mt-5 text-lg font-medium text-hull lg:hidden">
                  “{team.phrase}”
                </p>
                <dl className="mt-7 max-w-[28rem] border-t border-line text-[0.98rem]">
                  <div className="flex gap-6 border-b border-line py-3">
                    <dt className="w-20 shrink-0 text-ink-3">Posisi</dt>
                    <dd className="font-medium text-hull">{team.roles}</dd>
                  </div>
                  <div className="flex gap-6 border-b border-line py-3">
                    <dt className="w-20 shrink-0 text-ink-3">Paket</dt>
                    <dd>
                      <Link href="#paket" className="link text-hull">
                        {team.tests}
                      </Link>
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
