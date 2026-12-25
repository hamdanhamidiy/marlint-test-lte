'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Pennants from '@/components/signal/Pennants';
import SignalFlag from '@/components/signal/SignalFlag';
import ShipArt from '@/components/fleet/ShipArt';
import SeaLayer from '@/components/fleet/Sea';
import { FLEET } from '@/components/fleet/ships';
import { NIGHT_FROM, SEA, SKY } from '@/components/fleet/sky';
import { DESKTOP, gsap, MOTION_OK, ScrollTrigger } from '@/components/motion/gsap';
import { useSmoothScroll } from '@/components/motion/SmoothScroll';
import { EXAM_FORMAT, PACKAGES, PackageInfo } from '@/lib/packages';
import { SIGNAL_MEANINGS } from '@/lib/signals';
import { TestOffer, usePublicTests } from '@/lib/usePublicTests';
import { formatPriceIDR } from '@/lib/utils';

interface FleetProps {
  signedIn: boolean;
}

export default function Fleet({ signedIn }: FleetProps) {
  const offers = usePublicTests();
  const packages = useMemo(
    () => (offers ? PACKAGES.filter((item) => offers.has(item.number)) : PACKAGES),
    [offers]
  );

  return (
    <section id="paket" aria-labelledby="judul-paket" className="bg-white">
      <Parade packages={packages} offers={offers} signedIn={signedIn} />
      <Harbour packages={packages} offers={offers} signedIn={signedIn} />
    </section>
  );
}

interface ListProps {
  packages: readonly PackageInfo[];
  offers: Map<number, TestOffer> | null;
  signedIn: boolean;
}

const hrefFor = (number: number, signedIn: boolean) => (signedIn ? `/student/test/${number}` : '/register');

function Offer({ item, offers, signedIn, tone }: { item: PackageInfo; offers: ListProps['offers']; signedIn: boolean; tone: 'light' | 'dark' }) {
  const offer = offers?.get(item.number);
  const free = offer ? offer.is_free : item.number === 1;
  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
      {free ? (
        <Link href={hrefFor(item.number, signedIn)} className={`btn btn-sm ${tone === 'dark' ? '' : 'btn-hull'}`}>
          Kerjakan gratis
        </Link>
      ) : (
        <>
          {offer && <span className="font-data text-xl font-semibold">{formatPriceIDR(offer.price)}</span>}
          <Link href={hrefFor(item.number, signedIn)} className="link">
            {signedIn ? `Buka Test ${item.number}` : 'Daftar untuk membuka'}
          </Link>
        </>
      )}
    </div>
  );
}

/** Layar lebar: armada berlayar melewati layar mengikuti gulir. */
function Parade({ packages, offers, signedIn }: ListProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [length, setLength] = useState(0);
  const stops = useRef<number[]>([]);
  const { to } = useSmoothScroll();

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!root || !stage || !track) return;

    const mm = gsap.matchMedia();
    mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
      const slots = gsap.utils.toArray<HTMLElement>('[data-slot]', track);
      const ships = gsap.utils.toArray<HTMLElement>('[data-ship]', track);
      const skyAt = gsap.utils.interpolate(SKY.slice(0, slots.length));
      const seaAt = gsap.utils.interpolate(SEA.slice(0, slots.length));
      let current = -1;

      const measure = () => {
        const travel = Math.max(1, track.scrollWidth - window.innerWidth);
        // Kemajuan (0..1) saat tiap slot berada tepat di tengah layar.
        stops.current = slots.map((slot, i) => {
          if (i === 0) return 0;
          const center = slot.offsetLeft + slot.offsetWidth / 2 - window.innerWidth / 2;
          return Math.min(1, Math.max(0, center / travel));
        });
        return travel;
      };
      let travel = measure();
      setLength(travel);

      const apply = (progress: number) => {
        const points = stops.current;
        let i = 0;
        while (i < points.length - 2 && progress > points[i + 1]) i += 1;
        const span = Math.max(0.0001, points[i + 1] - points[i]);
        const local = Math.min(1, Math.max(0, (progress - points[i]) / span));
        const position = i + local;
        const t = position / (points.length - 1);
        stage.style.setProperty('--sky', skyAt(t));
        stage.style.setProperty('--sea', seaAt(t));
        const sun = sunRef.current;
        if (sun) {
          // Matahari turun sampai terbenam di sekitar kapal kedelapan, lalu bulan naik.
          const set = Math.min(1, position / 8.2);
          const rise = Math.max(0, (position - 8.6) / 1.4);
          const y = rise > 0 ? 70 - rise * 56 : 14 + Math.pow(set, 1.7) * 58;
          sun.style.transform = `translate3d(${(rise > 0 ? 78 : 83 - set * 24).toFixed(2)}vw, ${y.toFixed(2)}vh, 0)`;
          sun.style.backgroundColor =
            rise > 0
              ? '#FFF6D8'
              : gsap.utils.interpolate(['#FFFFFF', '#FFF6D8', '#FFCB1F', '#D4232E'], Math.min(1, position / 8));
          sun.style.scale = rise > 0 ? '0.5' : '1';
        }
        const next = Math.round(position);
        if (next !== current) {
          current = next;
          setActive(next);
        }
      };

      const tween = gsap.to(track, {
        x: () => -travel,
        ease: 'none',
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
          onRefreshInit: () => {
            travel = measure();
          },
        },
        onUpdate() {
          apply(this.progress());
        },
      });
      apply(0);

      // Kapal melaju sedikit lebih cepat daripada tulisannya.
      ships.forEach((ship) => {
        gsap.fromTo(
          ship,
          { x: 150 },
          {
            x: -110,
            ease: 'none',
            scrollTrigger: {
              trigger: ship,
              containerAnimation: tween,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          }
        );
      });

      const onResize = () => {
        travel = measure();
        setLength(travel);
      };
      window.addEventListener('resize', onResize);
      return () => window.removeEventListener('resize', onResize);
    });
    return () => mm.revert();
  }, [packages.length]);

  // Tinggi pembungkus baru diketahui setelah lintasan diukur.
  useEffect(() => {
    if (length) ScrollTrigger.refresh();
  }, [length]);

  const goTo = useCallback(
    (index: number) => {
      const root = rootRef.current;
      if (!root) return;
      const top = root.getBoundingClientRect().top + window.scrollY;
      const distance = root.offsetHeight - window.innerHeight;
      to(top + distance * (stops.current[index] ?? 0));
    },
    [to]
  );

  return (
    <div
      ref={rootRef}
      className="relative hidden motion-reduce:!hidden lg:block"
      style={{ height: length ? `calc(100vh + ${Math.round(length / 1.7)}px)` : '520vh' }}
    >
      <div
        ref={stageRef}
        className="sticky top-0 h-screen overflow-hidden"
        style={{ '--sky': SKY[0], '--sea': SEA[0], backgroundColor: 'var(--sky)' } as React.CSSProperties}
      >
        <div
          ref={sunRef}
          aria-hidden="true"
          className="absolute left-0 top-0 h-[15vh] w-[15vh] rounded-full bg-white"
          style={{ transform: 'translate3d(80vw, 14vh, 0)' }}
        />

        <SeaLayer
          className="bottom-0 h-[25.5vh]"
          fill="color-mix(in srgb, var(--sea) 62%, var(--sky))"
          length={260}
          swell={7}
          period={16}
          reverse
        />

        <div ref={trackRef} className="absolute inset-y-0 left-0 flex w-max will-change-transform">
          {/* Pembuka */}
          <div data-slot className="relative h-full w-[64vw] shrink-0">
            <div className="absolute left-[clamp(1.25rem,3.4vw,3.25rem)] top-[15vh] max-w-[56vw]">
              <div className="flex items-end gap-3">
                <SignalFlag code="U" className="h-[clamp(3rem,8vh,5rem)] w-auto" />
                <SignalFlag code="T" className="h-[clamp(3rem,8vh,5rem)] w-auto" />
                <p className="ml-2 max-w-[17rem] text-sm leading-snug">
                  Uniform Tango. Dalam kode isyarat: “{SIGNAL_MEANINGS.UT.id}”
                </p>
              </div>
              <h2 id="judul-paket" className="wide mt-[4vh] text-[clamp(2.6rem,min(6vw,10.5vh),6.4rem)] font-bold leading-[0.96] tracking-[-0.036em]">
                Mau berlayar di kapal apa?
              </h2>
              <p className="mt-[3vh] max-w-[36rem] text-lead">
                {packages.length} paket, masing-masing {EXAM_FORMAT.questions} soal. Paket 1 gratis.
                Paket lain dibuka lewat QRIS atau kode token dari LTE Cruise.
              </p>
            </div>
            <Buoy />
          </div>

          {packages.map((item, i) => {
            const isNight = item.number >= NIGHT_FROM;
            const on = active === i + 1;
            return (
              <article
                key={item.number}
                data-slot
                className={`relative h-full shrink-0 ${isNight ? 'text-white' : ''}`}
                data-tone={isNight ? 'dark' : undefined}
                style={{ width: `max(33rem, calc(${FLEET[item.number].width} / 340 * 37vh + 7rem))` }}
              >
                <div
                  className={`absolute left-0 top-[13.5vh] w-[29rem] transition-opacity duration-500 ${on ? '' : 'opacity-40'}`}
                >
                  <div className="flex items-center gap-3">
                    <Pennants number={item.number} className="h-10 w-auto" />
                    <p className="text-lg font-semibold">Test {item.number}</p>
                  </div>
                  <h3 className="wide mt-4 text-[clamp(1.7rem,min(2.7vw,4.6vh),2.9rem)] font-bold leading-[1.02] tracking-[-0.03em]">
                    {item.title}
                  </h3>
                  <p className="mt-3 max-w-[25rem] text-base leading-snug">{item.summary}</p>
                  <Offer item={item} offers={offers} signedIn={signedIn} tone={isNight ? 'dark' : 'light'} />
                </div>

                <div data-ship className="absolute bottom-[calc(20.4vh-0.1176*37vh)] left-0">
                  <div className={`ship-bob ${on ? 'is-active' : ''}`} style={{ animationDelay: `${-i * 0.9}s` }}>
                    <ShipArt
                      number={item.number}
                      night={isNight}
                      label={item.ship}
                      style={{ height: '37vh', width: 'auto' }}
                    />
                  </div>
                </div>
              </article>
            );
          })}
          <div className="h-full w-[14vw] shrink-0" />
        </div>

        <SeaLayer className="bottom-0 h-[21.4vh]" fill="var(--sea)" length={190} swell={8} period={11} />
        <SeaLayer
          className="bottom-0 h-[15vh]"
          fill="color-mix(in srgb, var(--sea) 78%, #061634)"
          length={320}
          swell={9}
          period={19}
          reverse
        />

        {/* Panji 1 sampai 10: penunjuk posisi sekaligus jalan pintas. */}
        <nav aria-label="Pilih paket" className="absolute inset-x-0 bottom-[2.6vh] text-white" data-tone="dark">
          <ol className="page-x flex items-end justify-between border-b border-white/35">
            {packages.map((item, i) => {
              const on = active === i + 1;
              return (
                <li key={item.number}>
                  <button
                    type="button"
                    onClick={() => goTo(i + 1)}
                    aria-current={on ? 'true' : undefined}
                    aria-label={`Test ${item.number}: ${item.title}`}
                    className="group flex h-16 flex-col justify-end"
                  >
                    <span
                      className={`block border-l-2 border-white pb-2 transition-[padding] duration-500 ease-hoist group-hover:pb-4 ${
                        on ? 'pb-6' : ''
                      }`}
                    >
                      <Pennants number={item.number} className="h-7 w-auto" />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
        <span className="sr-only" aria-live="polite">
          {active > 0 && packages[active - 1] ? `Test ${packages[active - 1].number}: ${packages[active - 1].title}` : ''}
        </span>
      </div>
    </div>
  );
}

function Buoy() {
  return (
    <div aria-hidden="true" className="absolute bottom-[16.4vh] right-[7vw]">
      <svg viewBox="0 0 60 110" className="buoy h-[13vh] w-auto overflow-visible">
        <path d="M22 62L27 18h6l5 44Z" fill="none" stroke="#0A2147" strokeWidth="3" />
        <path d="M24 44h12M23 53h14" stroke="#0A2147" strokeWidth="3" />
        <circle cx="30" cy="12" r="6" fill="#D4232E" />
        <path d="M8 62h44l-6 26q-16 10-32 0Z" fill="#FFCB1F" />
        <path d="M10 71h40l-2 9H12Z" fill="#D4232E" />
      </svg>
    </div>
  );
}

/** Ponsel, tablet, dan reduced motion: geser menyamping dengan gulir asli. */
function Harbour({ packages, offers, signedIn }: ListProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const cards = Array.from(rail.querySelectorAll<HTMLElement>('[data-card]'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(cards.indexOf(entry.target as HTMLElement));
        });
      },
      { root: rail, threshold: 0.6 }
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [packages.length]);

  const goTo = (index: number) => {
    const rail = railRef.current;
    const card = rail?.querySelectorAll<HTMLElement>('[data-card]')[index];
    if (!rail || !card) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({ left: card.offsetLeft - rail.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="bg-sky-200 pb-16 pt-20 motion-reduce:!block lg:hidden">
      <div className="page-x">
        <div className="flex items-end gap-2">
          <SignalFlag code="U" className="h-12 w-auto" />
          <SignalFlag code="T" className="h-12 w-auto" />
          <p className="ml-2 max-w-[13rem] text-xs leading-snug">
            Uniform Tango. Dalam kode isyarat: “{SIGNAL_MEANINGS.UT.id}”
          </p>
        </div>
        <h2 className="wide mt-6 text-display font-bold">Mau berlayar di kapal apa?</h2>
        <p className="mt-4 max-w-[36rem] text-lead">
          {packages.length} paket, masing-masing {EXAM_FORMAT.questions} soal. Paket 1 gratis. Paket lain
          dibuka lewat QRIS atau kode token dari LTE Cruise.
        </p>
      </div>

      <div
        ref={railRef}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-2"
        tabIndex={0}
        role="group"
        aria-label="Daftar paket, geser ke samping"
      >
        {packages.map((item) => {
          const isNight = item.number >= NIGHT_FROM;
          return (
            <article
              key={item.number}
              data-card
              className="flex w-[84vw] max-w-[26rem] shrink-0 snap-start flex-col bg-white"
            >
              <div
                className="relative h-52 overflow-hidden"
                style={{ backgroundColor: SKY[item.number] }}
              >
                <div className="absolute inset-x-3 bottom-[1.1rem]">
                  <ShipArt number={item.number} night={isNight} label={item.ship} className="w-full" />
                </div>
                <SeaLayer className="bottom-0 h-11" fill={SEA[item.number]} length={120} swell={4} period={8} />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3">
                  <Pennants number={item.number} className="h-7 w-auto" />
                  <p className="font-semibold">Test {item.number}</p>
                </div>
                <h3 className="semiwide mt-3 text-[1.45rem] font-bold leading-[1.08] tracking-[-0.025em]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-snug text-ink-2">{item.summary}</p>
                <div className="mt-auto">
                  <Offer item={item} offers={offers} signedIn={signedIn} tone="light" />
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="page-x mt-5">
        <ol className="grid max-w-[26rem] grid-cols-10">
          {packages.map((item, i) => (
            <li key={item.number}>
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-current={active === i ? 'true' : undefined}
                aria-label={`Test ${item.number}: ${item.title}`}
                className={`font-data flex h-11 w-full items-center justify-center text-sm font-semibold transition-colors ${
                  active === i ? 'bg-hull text-white' : 'text-hull'
                }`}
              >
                {item.number}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
