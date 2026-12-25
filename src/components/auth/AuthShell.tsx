'use client';

import React from 'react';
import Link from 'next/link';
import Logo from '@/components/brand/Logo';
import Hoist from '@/components/scene/Hoist';
import { readAloud } from '@/lib/signals';

interface AuthShellProps {
  /** Teks yang dikibarkan dengan bendera isyarat di sisi langit. */
  flags: string;
  title: React.ReactNode;
  children: React.ReactNode;
}

/** Kerangka halaman masuk dan daftar: langit dengan bendera, lalu formulir. */
export default function AuthShell({ flags, title, children }: AuthShellProps) {
  return (
    <div className="grid min-h-[100svh] bg-white lg:grid-cols-2">
      <aside
        className="flex flex-col overflow-hidden px-[clamp(1.25rem,3.4vw,3.25rem)] pb-5 pt-5 lg:sticky lg:top-0 lg:h-screen lg:pb-10"
        style={{
          backgroundImage:
            'linear-gradient(180deg, rgb(var(--sky-400)), rgb(var(--sky-300)) 30%, rgb(var(--sky-200)) 70%, rgb(var(--sky-100)))',
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <Link href="/" className="link-quiet font-medium lg:hidden">
            Beranda
          </Link>
        </div>
        <Hoist text={flags} cols={4} className="mt-5 h-36 sm:h-52 lg:mt-8 lg:h-auto lg:flex-1" />
        <div className="hidden pt-6 lg:block">
          <p className="wide break-words text-[clamp(2.75rem,5.6vw,6.5rem)] font-bold leading-[0.92] tracking-[-0.04em]">
            {title}
          </p>
          <p className="mt-5 max-w-[30rem] text-base" aria-live="polite">
            Dibaca: {readAloud(flags)}
          </p>
        </div>
      </aside>

      <main id="isi" className="flex flex-col px-[clamp(1.25rem,3.4vw,3.25rem)] py-8 lg:py-6">
        <div className="hidden justify-end lg:flex">
          <Link href="/" className="link-quiet py-2 font-medium">
            Kembali ke beranda
          </Link>
        </div>
        <div className="mx-auto w-full max-w-[27rem] lg:my-auto lg:py-10">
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
    <div role="alert" className="border-l-4 border-fail bg-fail-wash px-4 py-3 font-medium text-fail">
      {children}
    </div>
  );
}
