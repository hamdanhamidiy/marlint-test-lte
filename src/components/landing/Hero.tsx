'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Check } from 'lucide-react';
import Arrow from '@/components/ui/Arrow';
import Ship from '@/components/illustrations/Ship';
import DotSea from '@/components/motion/DotSea';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import Bubble from './Bubble';
import CrewCard from './CrewCard';

interface HeroProps {
  ctaHref: string;
  ctaLabel: string;
}

type Vars = React.CSSProperties & Record<`--${string}`, string>;

interface FloatProps {
  /** Seberapa jauh benda ini bergeser saat digulir dan mengikuti kursor. */
  depth: number;
  tilt?: number;
  delay: number;
  period?: number;
  className: string;
  children: React.ReactNode;
}

/** Benda melayang: lapisan luar untuk gulir dan kursor, lapisan dalam untuk masuk dan terapung. */
function Float({ depth, tilt = 0, delay, period = 6, className, children }: FloatProps) {
  return (
    <div data-depth={depth} className={`absolute ${className}`}>
      <div className="muncul" style={{ '--delay': `${delay}ms` } as Vars}>
        <div className="apung" style={{ '--miring': `${tilt}deg`, '--lama': `${period}s` } as Vars}>
          {children}
        </div>
      </div>
    </div>
  );
}

const CURSORS: Array<{ role: string; tone: string; place: string; path: Vars }> = [
  { role: 'Cabin steward', tone: 'text-signal', place: 'left-[21%] bottom-[23%]', path: { '--jx': '70px', '--jy': '-34px', '--lama': '14s' } },
  { role: 'Bartender', tone: 'text-hull', place: 'left-[49%] bottom-[19%]', path: { '--jx': '-90px', '--jy': '30px', '--lama': '17s' } },
  { role: 'Waiter', tone: 'text-[#0F7ACF]', place: 'left-[68%] bottom-[26%]', path: { '--jx': '60px', '--jy': '38px', '--lama': '12s' } },
];

/** Penunjuk berlabel jabatan, menjelajahi dek kapal. */
function RoleCursor({ role, tone, place, path, i }: (typeof CURSORS)[number] & { i: number }) {
  return (
    <div data-depth={0.25} aria-hidden="true" className={`absolute z-20 ${place}`}>
      <div className="muncul" style={{ '--delay': `${1500 + i * 160}ms` } as Vars}>
        <div className={`jelajah ${tone}`} style={path}>
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M2.5 2.5 17 8.4l-6.2 2.2L8.4 17z" />
          </svg>
          <span className="ml-4 block w-max rounded-full bg-current px-3 py-1">
            <span className="text-sm font-semibold text-white">{role}</span>
          </span>
        </div>
      </div>
    </div>
  );
}

/** Contoh soal kecil. Ditulis khusus untuk halaman ini, bukan dari bank soal. */
function MiniQuestion() {
  return (
    <div className="w-[13.5rem] rounded-[1.35rem] border border-line bg-white p-4 text-left shadow-[0_22px_50px_-26px_rgb(11_31_63/0.55)]">
      <p className="text-xs font-medium text-ink-3">Contoh soal</p>
      <p lang="en" className="mt-1 font-semibold leading-snug text-hull">
        Your table _____ ready, sir.
      </p>
      <div lang="en" className="mt-3 space-y-1.5 text-sm font-medium">
        <p className="flex items-center justify-between rounded-full bg-signal px-3.5 py-1.5 text-white">
          is <Check className="h-4 w-4" strokeWidth={2.6} />
        </p>
        <p className="rounded-full border border-line px-3.5 py-1.5 text-ink-2">are</p>
      </div>
    </div>
  );
}

/**
 * Pembuka beranda: kapal pesiar dari udara berlayar di atas kertas peta,
 * dikelilingi orang dan percakapan yang akan ditemui peserta di atas kapal.
 */
export default function Hero({ ctaHref, ctaLabel }: HeroProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const floats = gsap.utils.toArray<HTMLElement>('[data-depth]', root);
      const timeline = gsap.timeline({
        defaults: { ease: 'none', duration: 1 },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
      });
      timeline.to(root.querySelector('[data-ship]'), { x: () => window.innerWidth * 0.42 }, 0);
      timeline.to(root.querySelector('[data-copy]'), { y: 70 }, 0);
      floats.forEach((el) => timeline.to(el, { y: -190 * Number(el.dataset.depth) }, 0));

      if (!window.matchMedia('(hover: hover) and (min-width: 1024px)').matches) return;
      const follow = floats.map((el) => ({
        depth: Number(el.dataset.depth),
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3.out' }),
      }));
      const onMove = (event: PointerEvent) => {
        const shift = event.clientX / window.innerWidth - 0.5;
        follow.forEach((item) => item.x(shift * -46 * item.depth));
      };
      root.addEventListener('pointermove', onMove, { passive: true });
      return () => root.removeEventListener('pointermove', onMove);
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-labelledby="judul-utama"
      className="relative overflow-hidden bg-white pt-[var(--nav-h)] lg:h-[100svh] lg:max-h-[66rem] lg:min-h-[40rem]"
    >
      <div aria-hidden="true" className="kisi absolute inset-x-0 bottom-0 top-[var(--nav-h)]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-[var(--nav-h)] h-[72%] bg-[radial-gradient(46%_58%_at_50%_42%,#fff_52%,transparent)]" />

      <div data-copy className="page-x relative z-10 mx-auto max-w-page pt-10 text-center sm:pt-14 lg:pt-[clamp(1.75rem,6.2vh,4.5rem)]">
        <h1 id="judul-utama" className="wide text-hero text-hull">
          <span className="hoist-line">
            <span>Siap Marlins Test,</span>
          </span>
          <span className="block pt-[0.06em]">
            <span className="hoist-line !inline-block align-bottom">
              <span style={{ '--delay': '90ms' } as Vars}>siap&nbsp;</span>
            </span>
            {/* Sorotan seperti teks yang sedang dipilih saat membaca soal. */}
            <span className="relative inline-block align-bottom">
              <span aria-hidden="true" className="sorot-bidang absolute -inset-x-[0.07em] -bottom-[0.02em] top-[0.02em] bg-signal-soft/25" />
              <span className="hoist-line relative">
                <span style={{ '--delay': '150ms' } as Vars}>naik kapal.</span>
              </span>
              <span aria-hidden="true" className="absolute -inset-x-[0.07em] -bottom-[0.02em] top-[0.02em]">
                <span className="absolute inset-y-0 left-0 w-[3px] bg-signal">
                  <span className="absolute -left-[5px] -top-[10px] h-[13px] w-[13px] rounded-full bg-signal" />
                </span>
                <span className="sorot-ujung absolute inset-0">
                  <span className="absolute inset-y-0 right-0 w-[3px] bg-signal">
                    <span className="absolute -bottom-[10px] -left-[5px] h-[13px] w-[13px] rounded-full bg-signal" />
                  </span>
                </span>
              </span>
            </span>
          </span>
        </h1>
        <p
          className="settle-in mx-auto mt-7 max-w-[35rem] text-lead text-ink-2 lg:mt-[clamp(1.25rem,3.4vh,2rem)]"
          style={{ '--delay': '320ms' } as Vars}
        >
          Simulasi tes bahasa Inggris untuk calon kru hotel kapal pesiar: 60 soal, dengan hasil level CEFR begitu selesai.
        </p>
        <div
          className="settle-in mt-7 flex flex-wrap justify-center gap-3 lg:mt-[clamp(1.25rem,3.2vh,2rem)]"
          style={{ '--delay': '420ms' } as Vars}
        >
          <Link href={ctaHref} className="btn">
            {ctaLabel}
            <Arrow />
          </Link>
          <Link href="#coba" className="btn btn-ghost">
            Coba 5 soal
          </Link>
        </div>
      </div>

      {/* Panggung: di ponsel punya ruang sendiri, di layar lebar memenuhi seluruh pembuka. */}
      <div className="relative mt-7 h-[30rem] sm:h-[33rem] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <div className="absolute inset-x-0 bottom-0 h-[52%] text-sky-300 lg:h-[36%]">
          <DotSea />
        </div>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />

        <div
          data-ship
          className="absolute bottom-[15%] left-[-24%] aspect-[2333/446] w-[148%] will-change-transform sm:left-[-8%] sm:w-[116%] lg:bottom-[clamp(2.5rem,8.5vh,6rem)] lg:left-[calc(50%-min(37vw,62vh))] lg:w-[min(74vw,124vh)]"
        >
          <div className="kapal-masuk absolute inset-0">
            <Ship label="Kapal pesiar dilihat dari udara" priority sizes="(min-width: 1024px) 74vw, 148vw" />
          </div>
        </div>

        {CURSORS.map((cursor, i) => (
          <div key={cursor.role} className="hidden lg:contents">
            <RoleCursor {...cursor} i={i} />
          </div>
        ))}

        <Float depth={0.55} tilt={-6} delay={700} className="left-[6%] top-[2%] w-[8.4rem] sm:w-[11rem] lg:left-[4.2vw] lg:top-[18%] lg:w-[clamp(8.5rem,11.4vw,12rem)]">
          <CrewCard who="waiter" role="Waiter" tone="sky" priority />
        </Float>
        <Float depth={0.9} tilt={2} delay={1050} period={7} className="left-[4%] top-[45%] z-10 lg:left-[3vw] lg:top-[56%]">
          <Bubble who="guest">Could I have two extra towels, please?</Bubble>
        </Float>
        <Float depth={0.7} tilt={5} delay={820} period={6.6} className="right-[5%] top-[1%] lg:max-xl:hidden xl:right-[4vw] xl:top-[15%]">
          <MiniQuestion />
        </Float>
        <Float depth={0.45} tilt={-4} delay={940} period={7.4} className="hidden lg:right-[4.5vw] lg:top-[18%] lg:block lg:w-[clamp(8rem,10.4vw,11rem)] xl:right-[8.5vw] xl:top-[42%] xl:[@media(max-height:760px)]:hidden">
          <CrewCard who="bartender" role="Bartender" tone="blue" />
        </Float>
        <Float depth={1.05} tilt={-1} delay={1280} period={5.6} className="bottom-[3%] right-[5%] z-10 lg:bottom-[6%] lg:right-[3.4vw]">
          <Bubble who="crew">Certainly, madam. I’ll bring them right away.</Bubble>
        </Float>
      </div>
    </section>
  );
}
