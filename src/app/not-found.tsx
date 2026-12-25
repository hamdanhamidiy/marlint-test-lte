import type { Metadata } from 'next';
import React from 'react';
import Link from 'next/link';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <main id="isi" className="flex min-h-[100svh] flex-col bg-white pt-[var(--nav-h)]">
      <PublicNavbar />
      <div className="page-x mx-auto grid w-full max-w-page flex-1 content-center gap-10 py-16 md:grid-cols-2 md:items-center md:gap-16">
        <div>
          <h1 className="wide text-display text-hull">Rute ini tidak ada di peta.</h1>
          <p className="mt-6 max-w-[30rem] text-lead text-ink-2">
            Halaman yang Anda cari sudah pindah atau alamatnya salah ketik.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/" className="btn">
              Kembali ke beranda
            </Link>
            <Link href="/verify" className="btn btn-ghost">
              Cek sertifikat
            </Link>
          </div>
        </div>
        <DepartmentArt department="sea" label="Kapal pesiar di tengah laut, dilihat dari udara" priority className="photo-in aspect-[5/4] rounded-[2rem]" sizes="(min-width: 768px) 45vw, 100vw" />
      </div>
    </main>
  );
}
