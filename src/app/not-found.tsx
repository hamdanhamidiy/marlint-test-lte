import type { Metadata } from 'next';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import SeaLayer from '@/components/fleet/Sea';
import SignalFlag from '@/components/signal/SignalFlag';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

/** Halaman 404: bendera November, isyarat resmi untuk "tidak". */
export default function NotFound() {
  return (
    <main className="relative flex min-h-[100svh] flex-col overflow-hidden bg-sky-200">
      <div className="page-x mx-auto w-full max-w-page pt-6">
        <Logo />
      </div>
      <div className="page-x relative z-10 mx-auto grid w-full max-w-page flex-1 content-center gap-10 pb-44 pt-12 md:grid-cols-[auto_1fr] md:items-center md:gap-16">
        <SignalFlag code="N" className="flag-sway h-36 w-auto sm:h-52 lg:h-64" />
        <div>
          <h1 className="wide text-display font-bold">Tidak ada di peta.</h1>
          <p className="mt-6 max-w-[30rem] text-lead">
            Bendera November artinya “tidak”. Halaman yang Anda cari sudah pindah atau alamatnya salah ketik.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/" className="btn btn-hull">
              Kembali ke beranda
            </Link>
            <Link href="/verify" className="link py-2">
              Cek sertifikat
            </Link>
          </div>
        </div>
      </div>
      <SeaLayer className="bottom-0 h-28" fill="#1F6FC4" length={220} swell={9} period={11} />
    </main>
  );
}
