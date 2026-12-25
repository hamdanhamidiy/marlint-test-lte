'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  description?: string;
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
    <header className={`flex flex-col justify-between gap-5 md:flex-row md:items-end ${className}`}>
      <div className="min-w-0">
        {backHref && (
          <Link href={backHref} className="mb-2 inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-ink-2 hover:text-hull">
            <ArrowLeft className="h-4 w-4" />
            {backLabel}
          </Link>
        )}
        <h1 className="wide text-page-title font-bold">{title}</h1>
        {description && <p className="mt-2 max-w-[42rem] text-base text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}
