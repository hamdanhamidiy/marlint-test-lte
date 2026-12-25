'use client';

import React from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import type { Department } from '@/lib/packages';

interface AuthShellProps {
  /** Ilustrasi departemen di sisi kiri. Nilai lama berupa teks tetap diterima. */
  flags?: string;
  department?: Department | 'pare';
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Kerangka halaman masuk dan daftar: panel indigo dengan ilustrasi, lalu formulir. */
export default function AuthShell({ department = 'hospitality', title, children }: AuthShellProps) {
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <aside
        className="relative flex flex-col overflow-hidden bg-hull px-[clamp(1.25rem,3.4vw,3.25rem)] pb-6 pt-5 text-white lg:sticky lg:top-0 lg:h-screen lg:pb-12"
        data-tone="dark"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[26rem] w-[26rem] rounded-full bg-signal-soft/25 blur-3xl" />
        <div className="relative flex items-center justify-between gap-4">
          <Logo variant="light" subtitleText="LTE Cruise Kampung Inggris" />
          <Link href="/" className="link-quiet font-medium text-sky-100 lg:hidden">
            Beranda
          </Link>
        </div>
        <div className="relative hidden flex-1 items-center py-10 lg:flex">
          <DepartmentArt department={department} className="aspect-[8/5] w-full max-w-[34rem] rounded-3xl ring-1 ring-white/10" />
        </div>
        <div className="relative hidden lg:block">
          <p className="wide break-words text-[clamp(2.6rem,4.4vw,4.75rem)] leading-[0.98]">{title}</p>
          <p className="mt-5 max-w-[30rem] text-sky-200">
            Simulasi Marlins Test untuk housekeeping, galley, restoran, bar, dan front office kapal pesiar.
          </p>
        </div>
      </aside>

      <main id="isi" className="flex flex-col px-[clamp(1.25rem,3.4vw,3.25rem)] py-8 lg:py-6">
        <div className="hidden justify-end lg:flex">
          <Link href="/" className="link-quiet py-2 font-medium">
            Kembali ke beranda
          </Link>
        </div>
        <div className="mx-auto w-full max-w-[27rem] lg:my-auto lg:py-10">{children}</div>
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
    <div role="alert" className="rounded-xl border-l-4 border-fail bg-fail-wash px-4 py-3 font-medium text-fail">
      {children}
    </div>
  );
}
