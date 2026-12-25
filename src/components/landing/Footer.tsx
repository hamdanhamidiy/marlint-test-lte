'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import Arrow from '@/components/ui/Arrow';
import HoistText from '@/components/motion/HoistText';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

interface FooterProps {
  ctaHref: string;
  ctaLabel: string;
  signedIn: boolean;
}

const LINKS = [
  { label: 'Departemen', href: '/#departemen' },
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Paket ujian', href: '/#paket' },
  { label: 'Tentang LTE Cruise', href: '/#tentang' },
  { label: 'Tanya jawab', href: '/#tanya' },
  { label: 'Cek sertifikat', href: '/verify' },
];

/** Ajakan terakhir dan kaki halaman. */
export default function Footer({ ctaHref, ctaLabel, signedIn }: FooterProps) {
  return (
    <footer className="bg-white">
      <div className="overflow-hidden rounded-t-[clamp(1.75rem,4vw,3.5rem)] bg-hull text-white" data-tone="dark">
        <div className="page-x mx-auto max-w-page pt-20 lg:pt-28">
          <div className="grid items-end gap-x-16 gap-y-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <HoistText className="wide text-hero">Tamu pertama Anda sudah menunggu.</HoistText>
              <p className="mt-8 max-w-[30rem] text-lead text-sky-200">
                Daftar gratis dan kerjakan Test 1 sekarang. Hasilnya langsung keluar.
              </p>
              <Link href={ctaHref} className="btn mt-8">
                {ctaLabel}
                <Arrow />
              </Link>
            </div>
            <div className="lg:col-span-5">
              <DepartmentArt
                department="service"
                label="Steward menyerahkan handuk bersih kepada tamu di pintu kabin"
                className="aspect-[4/3] rounded-window"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
          </div>

          <div className="mt-20 flex flex-col gap-8 border-t border-white/15 pt-9 lg:flex-row lg:items-center lg:justify-between">
            <Logo variant="light" subtitleText="LTE Cruise Kampung Inggris" />
            <nav aria-label="Tautan kaki halaman">
              <ul className="flex flex-wrap gap-x-7 gap-y-1 text-[0.98rem] font-medium text-sky-100">
                {LINKS.map((item) => (
                  <li key={item.href} className="py-2">
                    <Link href={item.href} className="link-quiet">
                      {item.label}
                    </Link>
                  </li>
                ))}
                {!signedIn && (
                  <li className="py-2">
                    <Link href="/login" className="link-quiet">
                      Masuk
                    </Link>
                  </li>
                )}
              </ul>
            </nav>
          </div>
          <p className="pt-8 text-sm text-sky-300">
            © {new Date().getFullYear()} LTE Cruise Kampung Inggris, Pare. Simulasi latihan, bukan tes Marlins resmi.
          </p>
        </div>
        <Wordmark text="LTE Cruise" />
      </div>
    </footer>
  );
}

/** Nama selebar layar, terpotong garis air di tepi bawah. */
function Wordmark({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = ref.current;
    const span = box?.firstElementChild as HTMLElement | null;
    if (!box || !span) return;
    const fit = () => {
      span.style.fontSize = '100px';
      span.style.fontSize = `${(100 * box.clientWidth * 0.985) / span.offsetWidth}px`;
    };
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => observer.disconnect();
  }, []);

  return (
    <div className="page-x mt-6">
      <div ref={ref} aria-hidden="true" className="-mb-[3.5vw] select-none overflow-hidden whitespace-nowrap text-center leading-[0.95] text-white/[0.09]">
        <span className="inline-block text-[20vw] font-semibold tracking-[-0.055em]">{text}</span>
      </div>
    </div>
  );
}
