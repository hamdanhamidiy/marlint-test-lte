'use client';

import React from 'react';
import Image from 'next/image';
import PublicNavbar from '@/components/navbar/PublicNavbar';
import DotSea from '@/components/motion/DotSea';
import Bubble from '@/components/landing/Bubble';
import { CREW, type CrewKey } from '@/lib/photos';

interface AuthShellProps {
  title: React.ReactNode;
  /** Kru yang menyambut di panel biru, dengan percakapannya. */
  crew: CrewKey;
  guest: string;
  reply: string;
  children: React.ReactNode;
}

/** Kerangka halaman masuk dan daftar: navbar di atas, formulir di kiri, kru di panel biru. */
export default function AuthShell({ title, crew, guest, reply, children }: AuthShellProps) {
  return (
    <div className="flex min-h-[100svh] flex-col bg-white pt-[var(--nav-h)]">
      <PublicNavbar />
      <div className="grid flex-1 gap-3 p-3 pt-0 lg:grid-cols-[1fr_1.08fr]">
        <main id="isi" className="order-2 flex items-center px-[clamp(0.6rem,2.4vw,2.25rem)] py-8 lg:order-1 lg:py-10">
          <div className="settle-in mx-auto w-full max-w-[27rem]" style={{ '--delay': '100ms' } as React.CSSProperties}>
            {children}
          </div>
        </main>

        <aside
          data-tone="dark"
          className="relative order-1 h-64 overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-signal text-white sm:h-80 lg:sticky lg:top-[var(--nav-h)] lg:order-2 lg:h-[calc(100svh-var(--nav-h)-0.75rem)] lg:min-h-[34rem]"
        >
          <div className="absolute inset-x-0 bottom-0 h-1/2 text-white/30">
            <DotSea />
          </div>
          <p className="wide relative z-10 max-w-[56%] p-5 text-[clamp(1.6rem,4.2vw,4.25rem)] leading-[1.02] tracking-[-0.045em] sm:p-8 lg:max-w-none lg:p-11">{title}</p>
          <div className="absolute bottom-0 right-[2%] h-[88%] w-[48%] lg:left-1/2 lg:right-auto lg:h-[66%] lg:w-[78%] lg:-translate-x-1/2">
            <div className="muncul absolute inset-0" style={{ '--dari-y': '60px' } as React.CSSProperties}>
              <Image src={CREW[crew].src} alt={CREW[crew].alt} fill priority sizes="(min-width: 1024px) 45vw, 50vw" className="object-contain object-bottom" />
            </div>
          </div>
          <div className="muncul absolute left-[4%] top-[34%] z-10 max-lg:hidden" style={{ '--delay': '550ms' } as React.CSSProperties}>
            <Bubble who="guest" className="!max-w-[12rem]">
              {guest}
            </Bubble>
          </div>
          <div className="muncul absolute bottom-5 left-4 z-10 sm:left-8 lg:bottom-[7%] lg:left-auto lg:right-[4%]" style={{ '--delay': '1150ms' } as React.CSSProperties}>
            <Bubble who="crew" className="max-lg:!max-w-[11rem] max-lg:!px-3.5 max-lg:!py-2 !bg-white !text-signal [&_figcaption]:!text-ink-3">
              {reply}
            </Bubble>
          </div>
        </aside>
      </div>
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
