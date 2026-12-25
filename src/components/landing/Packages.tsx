'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Arrow from '@/components/ui/Arrow';
import FilterPills from '@/components/ui/FilterPills';
import { gsap } from '@/components/motion/gsap';
import { PACKAGE_GROUPS, PACKAGES, type PackageInfo } from '@/lib/packages';
import { PHOTOS } from '@/lib/photos';
import { usePublicTests } from '@/lib/usePublicTests';
import { formatPriceIDR } from '@/lib/utils';

interface PackagesProps {
  signedIn: boolean;
}

const hrefFor = (number: number, signedIn: boolean) => (signedIn ? `/student/test/${number}` : '/register');

/** Sepuluh paket sebagai daftar jadwal; fotonya mengikuti kursor. */
export default function Packages({ signedIn }: PackagesProps) {
  const offers = usePublicTests();
  const [group, setGroup] = useState<string>('semua');
  const [hovered, setHovered] = useState<PackageInfo | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const visible = useMemo(() => {
    const active = offers ? PACKAGES.filter((item) => offers.has(item.number)) : PACKAGES;
    return group === 'semua' ? active : active.filter((item) => item.group === group);
  }, [offers, group]);

  // Pratinjau foto membuntuti kursor; hanya untuk mouse.
  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview || !window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduced ? 0 : 0.55;
    const toX = gsap.quickTo(preview, 'x', { duration, ease: 'power3.out' });
    const toY = gsap.quickTo(preview, 'y', { duration, ease: 'power3.out' });
    const move = (event: PointerEvent) => {
      const box = list.getBoundingClientRect();
      toX(event.clientX - box.left);
      toY(event.clientY - box.top);
    };
    // Saat baru masuk daftar, foto langsung berada di bawah kursor.
    const enter = (event: PointerEvent) => {
      const box = list.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = event.clientY - box.top;
      toX(x, x);
      toY(y, y);
    };
    list.addEventListener('pointerenter', enter, { passive: true });
    list.addEventListener('pointermove', move, { passive: true });
    return () => {
      list.removeEventListener('pointerenter', enter);
      list.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <section id="paket" aria-labelledby="judul-paket" className="bg-white">
      <div className="page-x mx-auto max-w-page py-24 lg:py-36">
        <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText id="judul-paket" className="wide text-display text-hull lg:col-span-8">
            Sepuluh paket, dari kabin sampai ujian akhir.
          </HoistText>
          <p className="max-w-[30rem] text-lead text-ink-2 lg:col-span-4">
            Mulai dari Test 1 yang gratis, lalu pilih paket sesuai posisi yang Anda lamar.
          </p>
        </div>

        <FilterPills label="Saring paket" items={PACKAGE_GROUPS} value={group} onChange={setGroup} className="mt-12" />

        <div className="relative mt-6">
          <ul ref={listRef} className="border-t border-line" onPointerLeave={() => setHovered(null)}>
            {visible.map((item) => {
              const offer = offers?.get(item.number);
              const free = offer ? offer.is_free : item.number === 1;
              return (
                <li
                  key={item.number}
                  onPointerEnter={() => setHovered(item)}
                  className="settle-in group relative border-b border-line"
                >
                  <Link
                    href={hrefFor(item.number, signedIn)}
                    className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-x-5 py-5 outline-offset-[-3px] lg:grid-cols-[5rem_1.3fr_1fr_9rem_3rem] lg:gap-x-8 lg:py-7"
                  >
                    <DepartmentArt number={item.number} className="aspect-[5/4] rounded-xl lg:hidden" sizes="110px" />
                    <span className="font-data hidden text-lg text-ink-3 lg:block">{item.number}</span>
                    <span className="min-w-0">
                      <span className="block text-sm text-ink-3 lg:hidden">Test {item.number}</span>
                      <span className="wide block text-[1.25rem] leading-tight text-hull transition-transform duration-500 ease-hoist lg:text-[clamp(1.5rem,2.3vw,2.25rem)] lg:group-hover:translate-x-3">
                        {item.title}
                      </span>
                      <span className="mt-1.5 block text-sm text-ink-2 lg:hidden">
                        {free ? 'Gratis' : offer ? formatPriceIDR(offer.price) : `Level ${item.level}`}
                      </span>
                    </span>
                    <span className="hidden text-[0.98rem] leading-snug text-ink-2 lg:block">{item.roles}</span>
                    <span className="hidden text-right lg:block">
                      <span className={`font-data block text-lg font-semibold ${free ? 'text-pass' : 'text-hull'}`}>
                        {free ? 'Gratis' : offer ? formatPriceIDR(offer.price) : ''}
                      </span>
                      <span className="block text-sm text-ink-3">Level {item.level}</span>
                    </span>
                    <span className="grid h-11 w-11 place-items-center justify-self-end rounded-full border border-line text-hull transition-colors duration-300 group-hover:border-hull group-hover:bg-hull group-hover:text-white">
                      <Arrow to="up" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {visible.length === 0 && <p className="border-b border-line py-10 text-ink-2">Belum ada paket aktif di kelompok ini.</p>}

          <div ref={previewRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 hidden lg:block">
            <div
              className={`relative -ml-10 -mt-28 h-56 w-80 overflow-hidden rounded-3xl transition-[clip-path,opacity] duration-500 ease-hoist ${
                hovered ? 'opacity-100 [clip-path:inset(0_round_1.75rem)]' : 'opacity-0 [clip-path:inset(30%_35%_round_4rem)]'
              }`}
            >
              {PACKAGES.map((item) => (
                <Image
                  key={item.number}
                  src={PHOTOS[item.department].src}
                  alt=""
                  fill
                  sizes="320px"
                  className={`object-cover transition-opacity duration-300 ${hovered?.number === item.number ? 'opacity-100' : 'opacity-0'}`}
                  style={{ objectPosition: PHOTOS[item.department].focus }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
