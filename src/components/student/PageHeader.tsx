import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import HoistText from '@/components/motion/HoistText';

interface PageHeaderProps {
  title: string;
  description?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  description,
  backHref,
  backLabel = 'Kembali',
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div className={`flex flex-col justify-between gap-6 pb-2 md:flex-row md:items-end ${className}`}>
      <div className="min-w-0">
        {backHref && <BackLink href={backHref}>{backLabel}</BackLink>}
        <HoistText key={title} as="h1" className="wide text-[clamp(2.3rem,4.6vw,4.25rem)] leading-[1.02] tracking-[-0.045em] text-hull">
          {title}
        </HoistText>
        {description && <p className="settle-in mt-4 max-w-[38rem] text-lg leading-relaxed text-ink-2">{description}</p>}
      </div>
      {actions && <div className="settle-in flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group mb-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink-2 transition-colors hover:text-hull"
    >
      <ArrowLeft className="h-4 w-4 transition-transform duration-300 ease-hoist group-hover:-translate-x-1" />
      {children}
    </Link>
  );
}
