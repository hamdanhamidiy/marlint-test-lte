import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Logo from '@/components/brand/Logo';
import Arrow from '@/components/ui/Arrow';
import HoistText from '@/components/motion/HoistText';
import { SeaStrip } from '@/components/dashboard/PortalLoading';
import belakang from '../../../public/images/3d/kapal-belakang.webp';

interface FooterProps {
  ctaHref: string;
  ctaLabel: string;
  signedIn: boolean;
}

const LINKS = [
  { label: 'Coba soal', href: '/#coba' },
  { label: 'Paket ujian', href: '/#paket' },
  { label: 'Tentang LTE Cruise', href: '/#tentang' },
  { label: 'Tanya jawab', href: '/#tanya' },
  { label: 'Cek sertifikat', href: '/verify' },
];

/** Ajakan terakhir: kapal yang sama, kali ini berangkat. */
export default function Footer({ ctaHref, ctaLabel, signedIn }: FooterProps) {
  return (
    <footer data-tone="dark" className="text-white">
      <div className="relative overflow-hidden bg-signal">
        <div className="page-x mx-auto grid max-w-page items-end gap-x-10 lg:min-h-[34rem] lg:grid-cols-12">
          <div className="relative z-[3] pt-20 lg:col-span-6 lg:self-center lg:pb-28 lg:pt-24">
            <HoistText className="wide text-hero">Kapalnya berangkat. Anda sudah siap?</HoistText>
            <p className="mt-6 max-w-[28rem] text-lead text-sky-100">
              Kerjakan Test 1 sekarang. Gratis, dan hasilnya langsung keluar.
            </p>
            <Link href={ctaHref} className="btn mt-8">
              {ctaLabel}
              <Arrow />
            </Link>
          </div>
          <div className="relative z-[1] -mb-4 -mr-[22%] mt-6 aspect-[1/0.42] lg:col-span-6 lg:-ml-[18%] lg:-mr-[28%] lg:-mb-7 lg:mt-0">
            <Image src={belakang} alt="Kapal pesiar LTE Cruise berlayar menjauh" fill sizes="(min-width: 1024px) 70vw, 120vw" className="object-contain" />
          </div>
        </div>
        <SeaStrip className="bottom-3 z-0 h-12 text-signal-dark" drift="26s" />
        <SeaStrip className="bottom-0 z-[2] h-9 text-hull" drift="17s" />
      </div>

      <div className="bg-hull">
        <div className="page-x mx-auto flex max-w-page flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between">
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
        <p className="page-x mx-auto max-w-page border-t border-white/10 py-6 text-sm text-sky-300">
          © {new Date().getFullYear()} LTE Cruise Kampung Inggris, Pare. Simulasi latihan, bukan tes Marlins resmi.
        </p>
      </div>
    </footer>
  );
}
