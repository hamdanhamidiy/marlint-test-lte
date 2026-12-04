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
      subtitle: 'text-[10px]',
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
            ? 'bg-white/95 border-white/20 p-1'
            : 'bg-white border-slate-200 p-1 shadow-[0_1px_2px_rgba(10,26,54,0.05)]'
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
            className={`font-heading font-bold tracking-[-0.025em] whitespace-nowrap ${
              variant === 'light' ? 'text-white' : 'text-[#101D42]'
            } ${sizeClasses.text}`}
          >
            Marlins
            <span className={variant === 'light' ? 'text-[#D8B66B]' : 'text-[#2949B8]'}>
              Test
            </span>
          </span>

          {showBadge && badgeText && (
            <span
              className={`font-semibold uppercase tracking-wider rounded border shrink-0 ${sizeClasses.badge} ${
                variant === 'light'
                  ? 'bg-white/10 text-blue-100 border-white/20'
                  : 'bg-[#E8EDFC] text-[#2949B8] border-[#C7D4FA]'
              }`}
            >
              {badgeText}
            </span>
          )}
        </div>

        {showSubtitle && (
          <p
            className={`font-medium leading-tight whitespace-nowrap truncate mt-0.5 ${
              variant === 'light' ? 'text-blue-200/80' : 'text-slate-500'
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
      <Link href={href} className="inline-block transition-opacity hover:opacity-90">
        {content}
      </Link>
    );
  }

  return content;
}
