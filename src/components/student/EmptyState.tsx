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
      className={`bg-white border border-[#DDE2EC] rounded-lg text-center flex flex-col items-center justify-center ${
        compact ? 'px-6 py-8' : 'px-6 py-12'
      }`}
    >
      {illustration && <div className="mb-4">{illustration}</div>}
      <h2 className="font-heading text-base sm:text-lg font-semibold text-[#101D42] tracking-tight">
        {title}
      </h2>
      <p className="text-xs sm:text-sm text-[#667085] max-w-md mx-auto mt-1.5 leading-relaxed">
        {description}
      </p>

      {(actionLabel || secondaryLabel) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {actionLabel && actionHref && (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs sm:text-[13px] font-semibold transition-colors"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
          {actionLabel && !actionHref && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#2949B8] hover:bg-[#1E3A9A] text-white text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer"
            >
              <span>{actionLabel}</span>
            </button>
          )}
          {secondaryLabel && secondaryHref && (
            <Link
              href={secondaryHref}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white hover:bg-[#F6F7F9] text-[#101D42] border border-[#DDE2EC] text-xs sm:text-[13px] font-medium transition-colors"
            >
              <span>{secondaryLabel}</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
