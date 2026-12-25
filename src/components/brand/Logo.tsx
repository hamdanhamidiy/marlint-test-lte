import React from 'react';
import Link from 'next/link';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showBadge?: boolean;
  badgeText?: string;
  showSubtitle?: boolean;
  subtitleText?: string;
  /** `light` untuk latar gelap, `dark` untuk latar terang. */
  variant?: 'light' | 'dark';
  href?: string;
  className?: string;
  hideTextOnMobile?: boolean;
}

const SIZES = {
  sm: { flag: 'h-9 w-[2.9rem]', name: 'text-[0.95rem]', sub: 'text-2xs' },
  md: { flag: 'h-11 w-[3.5rem]', name: 'text-[1.06rem]', sub: 'text-xs' },
  lg: { flag: 'h-14 w-[4.4rem]', name: 'text-xl', sub: 'text-sm' },
  xl: { flag: 'h-16 w-20', name: 'text-2xl', sub: 'text-sm' },
} as const;

/** Lambang LTE Cruise di atas bendera perusahaan (house flag), diikuti nama produk. */
export default function Logo({
  size = 'md',
  showBadge = false,
  badgeText = '',
  showSubtitle = true,
  subtitleText = 'LTE Cruise',
  variant = 'dark',
  href = '/',
  className = '',
  hideTextOnMobile = false,
}: LogoProps) {
  const s = SIZES[size];
  const light = variant === 'light';

  const content = (
    <span className={`inline-flex select-none items-center gap-2.5 ${className}`}>
      <span
        className={`relative flex shrink-0 items-center bg-white pl-[0.3rem] ${s.flag}`}
        style={{ clipPath: 'polygon(0 0, 100% 0, 84% 50%, 100% 100%, 0 100%)' }}
      >
        <img
          src="/images/lte-cruise-logo.png"
          alt="LTE Cruise"
          width={328}
          height={319}
          className="h-[86%] w-auto object-contain"
        />
      </span>

      <span className={`min-w-0 flex-col leading-none ${hideTextOnMobile ? 'hidden sm:flex' : 'flex'}`}>
        <span className="flex items-center gap-2 whitespace-nowrap">
          <span className={`wide font-bold tracking-[-0.03em] ${s.name} ${light ? 'text-white' : 'text-hull'}`}>
            Marlins Test
          </span>
          {showBadge && badgeText && (
            <span className={`tag ${light ? 'bg-white/15 text-white' : 'bg-sky-100 text-signal'}`}>{badgeText}</span>
          )}
        </span>
        {showSubtitle && (
          <span
            className={`mt-1 truncate whitespace-nowrap font-medium ${s.sub} ${light ? 'text-sky-200' : 'text-hull/85'}`}
          >
            {subtitleText}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-block" aria-label={`Marlins Test, ${subtitleText}`}>
      {content}
    </Link>
  );
}
