'use client';

import React from 'react';
import Link from 'next/link';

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

/** Tiang kerek tanpa bendera: belum ada yang dikibarkan di sini. */
function BareHalyard({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 96 120" className={className} fill="none" aria-hidden="true">
      <path d="M22 118V6" stroke="rgb(var(--hull))" strokeWidth="3" />
      <path d="M12 118h20" stroke="rgb(var(--hull))" strokeWidth="3" />
      <circle cx="22" cy="6" r="4" fill="rgb(var(--buoy))" />
      <path d="M26 12C40 40 40 74 26 100" stroke="rgb(var(--hull))" strokeWidth="1.4" />
      <path
        d="M37 34H92L80 52L92 70H37"
        stroke="rgb(var(--signal))"
        strokeWidth="1.6"
        strokeDasharray="4 5"
        strokeLinejoin="round"
      />
    </svg>
  );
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
    <div className={`flex items-center gap-7 rounded-2xl border border-line bg-white ${compact ? 'p-6' : 'p-7 sm:p-10'}`}>
      <BareHalyard className={`hidden shrink-0 sm:block ${compact ? 'h-24' : 'h-32'}`} />
      <div>
        <h2 className="semiwide text-xl font-bold">{title}</h2>
        <p className="mt-2 max-w-[34rem] text-sm text-ink-2">{description}</p>
        {(actionLabel || secondaryLabel) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            {actionLabel && actionHref && (
              <Link href={actionHref} className="btn btn-sm btn-signal">
                {actionLabel}
              </Link>
            )}
            {actionLabel && !actionHref && onAction && (
              <button type="button" onClick={onAction} className="btn btn-sm btn-signal">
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
