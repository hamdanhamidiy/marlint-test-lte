import React from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';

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
    <footer className="relative overflow-hidden bg-hull text-white" data-tone="dark">
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -left-32 h-[30rem] w-[30rem] rounded-full bg-signal-soft/20 blur-3xl" />
      <div className="page-x relative mx-auto max-w-page pt-20 lg:pt-28">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <p className="wide text-[clamp(2.6rem,6vw,5.5rem)] leading-[0.98] lg:col-span-8">
            Siap menyapa tamu pertama Anda <em className="font-medium italic text-signal-soft">di atas kapal?</em>
          </p>
          <div className="lg:col-span-4 lg:pb-3">
            <p className="text-sky-200">Daftar gratis dan kerjakan Test 1 sekarang. Hasilnya langsung keluar.</p>
            <Link href={ctaHref} className="btn btn-white mt-6">
              {ctaLabel}
            </Link>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-8 border-t border-white/15 py-10 lg:flex-row lg:items-center lg:justify-between">
          <Logo variant="light" subtitleText="LTE Cruise Kampung Inggris" />
          <nav aria-label="Tautan kaki halaman">
            <ul className="flex flex-wrap gap-x-7 gap-y-3 text-[0.95rem] font-medium text-sky-100">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-quiet">
                    {item.label}
                  </Link>
                </li>
              ))}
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
        <p className="pb-10 text-sm text-sky-300">
          © {new Date().getFullYear()} LTE Cruise Kampung Inggris, Pare. Simulasi latihan, bukan tes Marlins resmi.
        </p>
      </div>
    </footer>
  );
}
