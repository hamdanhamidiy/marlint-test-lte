'use client';

import React from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import type { PhotoKey } from '@/lib/photos';

interface AuthShellProps {
  /** Foto departemen di sisi kiri. */
  department?: PhotoKey;
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Kerangka halaman masuk dan daftar: foto kru di jendela besar, lalu formulir. */
export default function AuthShell({ department = 'hospitality', title, children }: AuthShellProps) {
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-[1.12fr_1fr]">
      <aside className="p-3 pb-0 lg:sticky lg:top-0 lg:h-screen lg:pb-3 lg:pr-0" data-tone="dark">
        <div className="relative flex h-[13.5rem] flex-col justify-between overflow-hidden rounded-window bg-hull p-4 text-white sm:h-64 lg:h-full lg:p-9">
          <DepartmentArt
            department={department}
            className="window-open !absolute inset-0"
            sizes="(min-width: 1024px) 55vw, 100vw"
            priority
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-hull-deep/90 via-hull-deep/15 to-hull-deep/55" />
          <div className="relative flex items-center justify-between gap-4">
            <Logo variant="light" size="sm" subtitleText="LTE Cruise Kampung Inggris" />
            <Link href="/" className="link-quiet py-2 font-medium lg:hidden">
              Beranda
            </Link>
          </div>
          <p className="wide relative max-w-[34rem] break-words text-[clamp(1.75rem,4.6vw,4.5rem)] leading-[0.98]">{title}</p>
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
