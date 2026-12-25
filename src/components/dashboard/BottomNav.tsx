'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import {
  AssessmentIcon,
  MaritimeCertificateIcon,
  MaritimeDashboardIcon,
  SMCPBookIcon,
} from '@/components/icons/maritime';

const ITEMS = [
  { name: 'Beranda', href: '/student/dashboard', icon: MaritimeDashboardIcon },
  { name: 'Ujian', href: '/student/tests', also: '/student/test/', icon: AssessmentIcon },
  { name: 'Materi', href: '/student/articles', icon: SMCPBookIcon },
  { name: 'Sertifikat', href: '/student/certificates', icon: MaritimeCertificateIcon },
];

/** Menu bawah untuk ponsel: empat tujuan utama, sisanya di balik tombol Menu. */
export default function BottomNav({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname() ?? '';
  const active = ITEMS.findIndex(
    (item) => pathname.startsWith(item.href) || (item.also && pathname.startsWith(item.also))
  );

  return (
    <nav
      aria-label="Menu bawah"
      data-tone="dark"
      className="no-print fixed inset-x-3 bottom-3 z-30 rounded-3xl bg-hull p-1.5 text-white shadow-[0_18px_40px_-16px_rgba(6,18,36,0.6)] lg:hidden"
      style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="relative grid grid-cols-5">
        {active >= 0 && (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-1/5 rounded-[1.35rem] bg-white/[0.14] transition-transform duration-500 ease-hoist"
            style={{ transform: `translateX(${active * 100}%)` }}
          />
        )}
        {ITEMS.map((item, i) => {
          const Icon = item.icon;
          const on = i === active;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={on ? 'page' : undefined}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors duration-300 ${
                on ? 'text-buoy' : 'text-sky-200'
              }`}
            >
              <Icon className="h-[22px] w-[22px]" />
              {item.name}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onOpenMenu}
          className="relative flex min-h-[54px] flex-col items-center justify-center gap-1 text-2xs font-medium text-sky-200"
        >
          <Menu className="h-[22px] w-[22px]" strokeWidth={1.7} />
          Menu
        </button>
      </div>
    </nav>
  );
}
