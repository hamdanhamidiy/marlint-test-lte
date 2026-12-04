'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

export default function PageHeader({
  eyebrow,
  title,
  description,
  backHref,
  backLabel = 'Kembali',
  actions,
  className = '',
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E2E8F0] ${className}`}
    >
      <div className="space-y-1.5 min-w-0">
        {backHref && (
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0284C7] transition-colors mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </Link>
        )}
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0284C7]">
            {eyebrow}
          </p>
        )}
        <h1 className="font-heading text-2xl sm:text-[28px] font-bold text-[#081B32] tracking-[-0.025em] leading-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#475569] leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>

      {actions && <div className="shrink-0 flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}
