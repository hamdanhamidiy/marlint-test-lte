import React from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  badgeText?: string;
  showSubtitle?: boolean;
  subtitleText?: string;
  variant?: 'light' | 'dark';
  href?: string;
  className?: string;
  hideTextOnMobile?: boolean;
}

export default function Logo({
  size = 'md',
  showBadge = false,
  badgeText = '',
  showSubtitle = true,
  subtitleText = 'LTE Cruise Training Center',
  variant = 'dark',
  href = '/',
  className = '',
  hideTextOnMobile = false,
}: LogoProps) {
  const sizeClasses = {
    sm: {
      imgBox: 'w-7 h-7',
      text: 'text-[14px]',
      badge: 'text-[9px] px-1.5 py-0.5',
      subtitle: 'text-[9px]',
    },
    md: {
      imgBox: 'w-8 h-8',
      text: 'text-[15px]',
      badge: 'text-[10px] px-2 py-0.5',
      subtitle: 'text-[10px]',
    },
    lg: {
      imgBox: 'w-10 h-10',
      text: 'text-lg',
      badge: 'text-[10px] px-2 py-0.5',
      subtitle: 'text-[11px]',
    },
    xl: {
      imgBox: 'w-12 h-12',
      text: 'text-xl sm:text-2xl',
      badge: 'text-xs px-2.5 py-0.5',
      subtitle: 'text-xs',
    },
  }[size];

  const content = (
    <div className={`inline-flex items-center gap-2.5 select-none group ${className}`}>
      <div
        className={`${sizeClasses.imgBox} relative flex items-center justify-center shrink-0 rounded-lg border transition-transform duration-300 ease-out group-hover:scale-[1.03] ${
          variant === 'light'
            ? 'bg-white/10 border-white/15 p-1'
            : 'bg-white border-zinc-200/90 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
        }`}
      >
        <img
          src="/images/lte-cruise-logo.png"
          alt="Marlins Test - LTE Cruise"
          className="w-full h-full object-contain"
        />
      </div>

      <div className={`flex flex-col justify-center min-w-0 ${hideTextOnMobile ? 'hidden sm:flex' : ''}`}>
        <div className="flex items-center gap-1.5 leading-none whitespace-nowrap">
          <span
            className={`font-heading font-semibold tracking-[-0.03em] whitespace-nowrap ${
              variant === 'light' ? 'text-white' : 'text-zinc-950'
            } ${sizeClasses.text}`}
          >
            Marlins
            <span className={variant === 'light' ? 'text-zinc-400 font-normal' : 'text-zinc-500 font-normal'}>
              Test
            </span>
          </span>

          {showBadge && badgeText && (
            <span
              className={`font-mono font-medium uppercase tracking-[0.1em] rounded border shrink-0 ${sizeClasses.badge} ${
                variant === 'light'
                  ? 'bg-white/10 text-zinc-200 border-white/15'
                  : 'bg-zinc-100 text-zinc-700 border-zinc-200'
              }`}
            >
              {badgeText}
            </span>
          )}
        </div>

        {showSubtitle && (
          <p
            className={`font-mono uppercase tracking-[0.09em] leading-tight whitespace-nowrap truncate mt-0.5 ${
              variant === 'light' ? 'text-zinc-400' : 'text-zinc-500'
            } ${sizeClasses.subtitle}`}
          >
            {subtitleText}
          </p>
        )}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-block transition-opacity hover:opacity-85">
        {content}
      </Link>
    );
  }

  return content;
}
