'use client';

import React from 'react';
import Link from 'next/link';
import DepartmentArt from '@/components/illustrations/DepartmentArt';

interface EmptyStateProps {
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
    <div className={`flex flex-col items-start gap-6 rounded-3xl border border-line bg-white sm:flex-row sm:items-center sm:gap-8 ${compact ? 'p-6' : 'p-7 sm:p-10'}`}>
      <DepartmentArt department="sea" className={`shrink-0 rounded-2xl ${compact ? 'h-24 w-32' : 'h-36 w-full sm:w-52'}`} sizes="220px" />
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.022em]">{title}</h2>
        <p className="mt-2 max-w-[34rem] text-base text-ink-2">{description}</p>
        {(actionLabel || secondaryLabel) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            {actionLabel && actionHref && (
              <Link href={actionHref} className="btn btn-sm">
                {actionLabel}
              </Link>
            )}
            {actionLabel && !actionHref && onAction && (
              <button type="button" onClick={onAction} className="btn btn-sm">
                {actionLabel}
              </button>
            )}
            {secondaryLabel && secondaryHref && (
              <Link href={secondaryHref} className="link text-sm">
                {secondaryLabel}
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
