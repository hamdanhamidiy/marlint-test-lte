import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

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
    <div className={`flex flex-col justify-between gap-5 md:flex-row md:items-end ${className}`}>
      <div className="min-w-0">
        {backHref && <BackLink href={backHref}>{backLabel}</BackLink>}
        <h1 className="wide text-page-title text-hull">{title}</h1>
        {description && <p className="mt-2.5 max-w-[42rem] text-base text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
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
