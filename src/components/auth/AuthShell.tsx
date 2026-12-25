'use client';

import React from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import Image from 'next/image';
import { SeaStrip } from '@/components/dashboard/PortalLoading';
import depan from '../../../public/images/3d/kapal-depan.webp';

interface AuthShellProps {
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Kerangka halaman masuk dan daftar: kapal 3D di panggung biru, lalu formulir. */
export default function AuthShell({ title, children }: AuthShellProps) {
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-[1.12fr_1fr]">
      <aside className="p-3 pb-0 lg:sticky lg:top-0 lg:h-screen lg:pb-3 lg:pr-0" data-tone="dark">
        <div className="relative flex h-[15rem] flex-col overflow-hidden rounded-window bg-signal p-4 text-white sm:h-72 lg:h-full lg:p-9">
          <div className="relative z-10 flex items-center justify-between gap-4">
            <Logo variant="light" size="sm" subtitleText="LTE Cruise Kampung Inggris" />
            <Link href="/" className="link-quiet py-2 font-medium lg:hidden">
              Beranda
            </Link>
          </div>
          <p className="wide relative z-10 max-w-[30rem] break-words text-[clamp(1.6rem,3.6vw,3.25rem)] leading-[1.08] mt-5 lg:mt-[12vh]">
            {title}
          </p>
          <div className="ship-in absolute bottom-0 left-[6%] -mb-[1%] aspect-[1/0.42] w-[118%] max-lg:left-[30%] max-lg:w-[88%] lg:-mb-[4%]">
            <Image src={depan} alt="Kapal pesiar LTE Cruise dalam bentuk 3D" fill priority sizes="(min-width: 1024px) 60vw, 90vw" className="object-contain" />
          </div>
          <SeaStrip className="bottom-0 h-8 text-signal-dark lg:h-14" drift="18s" />
        </div>
      </aside>

      <main id="isi" className="flex flex-col px-[clamp(1.25rem,3.4vw,3.25rem)] py-8 lg:py-7">
        <div className="hidden justify-end lg:flex">
          <Link href="/" className="link-quiet py-2 font-medium">
            Kembali ke beranda
          </Link>
        </div>
        <div className="settle-in mx-auto w-full max-w-[27rem] lg:my-auto lg:py-10" style={{ '--delay': '120ms' } as React.CSSProperties}>
          {children}
        </div>
      </main>
    </div>
  );
}

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  hint?: string;
}

export function Field({ id, label, hint, className = '', ...props }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-bantuan`} className="text-sm text-ink-2">
          {hint}
        </p>
      )}
      <input
        id={id}
        aria-describedby={hint ? `${id}-bantuan` : undefined}
        className={`field mt-2 ${className}`}
        {...props}
      />
    </div>
  );
}

export function PasswordField({ id, label, hint, ...props }: FieldProps) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-bantuan`} className="text-sm text-ink-2">
          {hint}
        </p>
      )}
      <div className="relative mt-2">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-describedby={hint ? `${id}-bantuan` : undefined}
          className="field pr-32"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          className="absolute inset-y-0 right-1 my-1 px-3 text-sm font-semibold text-signal"
        >
          {visible ? 'Sembunyikan' : 'Lihat'}
          <span className="sr-only"> kata sandi</span>
        </button>
      </div>
    </div>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-2xl bg-fail-wash px-4 py-3 font-medium text-fail">
      {children}
    </div>
  );
}
