'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

interface EmptyStateProps {
  illustration?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  secondaryLabel?: string;
  secondaryHref?: string;
  compact?: boolean;
}

export default function EmptyState({
  illustration,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
  secondaryLabel,
  secondaryHref,
  compact = false,
}: EmptyStateProps) {
  return (
    <div
      className={`bg-white border border-[#E2E8F0] rounded-xl text-center flex flex-col items-center justify-center ${
        compact ? 'px-6 py-9' : 'px-6 py-12 sm:py-14'
      }`}
    >
      {illustration && <div className="mb-4">{illustration}</div>}
      <h2 className="font-heading text-base sm:text-lg font-semibold text-[#081B32] tracking-tight">
        {title}
      </h2>
      <p className="text-xs sm:text-sm text-[#64748B] max-w-md mx-auto mt-1.5 leading-relaxed">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
          {actionLabel && !actionHref && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-[#081B32] border border-[#E2E8F0] text-xs sm:text-[13px] font-medium transition-colors"
            >
              <span>{secondaryLabel}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
