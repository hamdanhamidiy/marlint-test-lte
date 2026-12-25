'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Arrow from '@/components/ui/Arrow';
import ObjectArt from '@/components/illustrations/ObjectArt';
import { SeaStrip } from '@/components/dashboard/PortalLoading';
import { gsap } from '@/components/motion/gsap';
import { DEPARTMENT_OBJECT } from '@/lib/objects';
import type { Department } from '@/lib/packages';
import depan from '../../../public/images/3d/kapal-depan.webp';
import sisi from '../../../public/images/3d/kapal-sisi.webp';

interface StageProps {
  ctaHref: string;
  ctaLabel: string;
}

type DeckKey = Extract<Department, 'housekeeping' | 'galley' | 'restaurant' | 'bar' | 'front-office' | 'safety'>;

/** Letak tiap departemen di gambar tampak samping (x, y, lebar, tinggi dalam persen); dihitung oleh scripts/3d/ship.py. */
const DECKS: Array<{ key: DeckKey; name: string; place: string; zone: [number, number, number, number]; tasks: string; phrase: string; tests: string }> = [
  {
    key: 'housekeeping',
    name: 'Housekeeping',
    place: 'Kabin tamu',
    zone: [9.22, 39.97, 61.55, 15.39],
    tasks: 'Merapikan kabin, turndown service, dan menjawab permintaan tamu lewat telepon.',
    phrase: 'I’ll bring two extra towels right away.',
    tests: 'Test 2',
  },
  {
    key: 'restaurant',
    name: 'Restoran',
    place: 'Ruang makan',
    zone: [18.0, 31.21, 26.0, 4.57],
    tasks: 'Menyambut tamu, menjelaskan menu, mencatat pesanan, dan menangani alergi makanan.',
    phrase: 'Today’s special is grilled salmon. Do you have any allergies?',
    tests: 'Test 4',
  },
  {
    key: 'bar',
    name: 'Bar',
    place: 'Dek kolam',
    zone: [45.0, 32.0, 14.4, 5.0],
    tasks: 'Menawarkan minuman, menjelaskan paket, dan menolak dengan sopan bila tamu sudah cukup.',
    phrase: 'Would you like to see our non-alcoholic cocktails as well?',
    tests: 'Test 5',
  },
  {
    key: 'galley',
    name: 'Galley',
    place: 'Dapur di dek bawah',
    zone: [7.68, 61.2, 65.27, 7.4],
    tasks: 'Membaca resep dan label alergen, mengikuti instruksi chef, dan menjaga suhu penyimpanan.',
    phrase: 'Yes, Chef. The label says “contains nuts”.',
    tests: 'Test 3 dan 9',
  },
  {
    key: 'front-office',
    name: 'Front office',
    place: 'Atrium',
    zone: [71.0, 39.97, 9.3, 18.6],
    tasks: 'Check-in, kartu kabin, informasi pelabuhan, tagihan, dan keluhan tamu.',
    phrase: 'All aboard time is 5:30 p.m. Please don’t be late.',
    tests: 'Test 6 dan 8',
  },
  {
    key: 'safety',
    name: 'Keselamatan',
    place: 'Dek sekoci',
    zone: [16.6, 54.9, 47.0, 5.3],
    tasks: 'Muster drill, mengarahkan tamu ke titik kumpul, dan memahami pengumuman darurat.',
    phrase: 'Please put on your life jacket and follow me to station B.',
    tests: 'Test 7',
  },
];

const FRAMES = 40;
const frameUrl = (i: number) => `/images/3d/putar/${String(i).padStart(3, '0')}.webp`;

/**
 * Pembuka beranda. Kapal 3D datang dari depan; begitu digulir ia berputar
 * menyamping, laut naik, dan tiap bagiannya menunjukkan siapa yang bekerja di
 * sana. Di layar kecil kedua adegan tampil berurutan tanpa disematkan.
 */
export default function Stage({ ctaHref, ctaLabel }: StageProps) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const mm = gsap.matchMedia();

    mm.add({ wide: '(min-width: 1024px)', calm: '(prefers-reduced-motion: reduce)' }, (context) => {
      const { wide, calm } = context.conditions as { wide: boolean; calm: boolean };
      if (!wide) return;
      const pick = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`);
      const [copy, ship, front, side, sea] = ['copy', 'ship', 'front', 'side', 'sea'].map(pick);
      const decks = Array.from(root.querySelectorAll<HTMLElement>('[data-decks]'));
      const ctx = canvas.getContext('2d');
      const frames: Array<ImageBitmap | null> = Array(FRAMES).fill(null);
      let alive = true;
      let ready = false;
      let shown = -1;

      // Diam: gambar tajam. Bergerak: putaran di kanvas.
      const show = (t: number) => {
        const index = Math.round(t * (FRAMES - 1));
        const moving = ready && t > 0.004 && t < 0.996;
        // Selama putaran belum termuat, dua gambar diam melebur pelan.
        const blend = gsap.utils.clamp(0, 1, (t - 0.35) / 0.3);
        canvas.style.opacity = moving ? '1' : '0';
        if (front) front.style.opacity = moving ? '0' : String(1 - blend);
        if (side) side.style.opacity = moving ? '0' : String(blend);
        if (moving && index !== shown && ctx && frames[index]) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(frames[index] as ImageBitmap, 0, 0, canvas.width, canvas.height);
          shown = index;
        }
      };

      // Garis air kapal ada di 72% tinggi gambarnya; di mana pun lautnya, lambung tercelup pas di situ.
      const low = 0.17;
      const seaHeight = () => sea?.offsetHeight ?? 0;
      const shipAt = (level: number) => (ship?.offsetHeight ?? 0) * (level === 1 ? 0.285 : 0.2) - seaHeight() * level;

      const turn = { t: 0 };
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: root, start: 'top top', end: 'bottom bottom', scrub: calm ? true : 0.45, invalidateOnRefresh: true },
      });
      timeline
        .to(copy, { autoAlpha: 0, y: calm ? 0 : -36, duration: 0.2 }, 0.04)
        .to(turn, { t: 1, duration: 0.56, onUpdate: () => show(turn.t) }, 0.04)
        .fromTo(ship, { y: () => shipAt(low) }, { y: () => shipAt(1), duration: 0.5 }, 0.12)
        .fromTo(sea, { y: () => seaHeight() * (1 - low) }, { y: 0, duration: 0.5 }, 0.12)
        .fromTo(decks, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.6)
        .to({}, { duration: 0.3 }, 0.7);

      // Putaran dimuat setelah halaman tenang, dan tidak pada mode hemat data atau perangkat bermemori kecil.
      const device = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
      let timer = 0;
      if (!calm && !device.connection?.saveData && (device.deviceMemory ?? 8) >= 4) {
        timer = window.setTimeout(async () => {
          await Promise.all(
            frames.map(async (_, i) => {
              try {
                const blob = await (await fetch(frameUrl(i))).blob();
                if (alive) frames[i] = await createImageBitmap(blob);
              } catch {
                /* Tanpa putaran, dua gambar diam tetap bergantian. */
              }
            })
          );
          ready = alive && frames.every(Boolean);
          if (ready) show(turn.t);
        }, 900);
      }

      return () => {
        alive = false;
        window.clearTimeout(timer);
        frames.forEach((frame) => frame?.close());
        [front, side].forEach((el) => el?.style.removeProperty('opacity'));
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="judul-utama" className="relative bg-signal text-white lg:h-[235vh]" data-tone="dark">
      <div className="relative overflow-hidden lg:sticky lg:top-0 lg:h-screen lg:min-h-[38rem]">
        <div data-copy className="page-x relative z-10 mx-auto max-w-page pt-28 lg:pt-[max(7rem,14vh)]">
          <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <h1 id="judul-utama" className="wide text-hero">
              <span className="hoist-line">
                <span>Siap Marlins Test,</span>
              </span>
              <span className="hoist-line">
                <span style={{ '--delay': '80ms' } as React.CSSProperties}>siap naik kapal.</span>
              </span>
            </h1>
            <div className="settle-in max-w-[31rem] lg:pb-2" style={{ '--delay': '200ms' } as React.CSSProperties}>
              <p className="text-lead text-sky-100">
                Simulasi tes bahasa Inggris untuk calon kru hotel kapal pesiar: 60 soal, dengan hasil level CEFR begitu
                selesai.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={ctaHref} className="btn">
                  {ctaLabel}
                  <Arrow />
                </Link>
                <Link href="#coba" className="btn btn-glass">
                  Coba 5 soal
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:absolute lg:inset-x-0 lg:bottom-0">
          <div
            data-ship
            className="relative z-[1] ml-[-14%] mt-4 aspect-[1/0.42] w-[140%] lg:[transform:translateY(calc(20%_-_0.17*max(40vh,19.5rem)))] lg:mx-auto lg:mt-0 lg:w-[min(96vw,148vh)] lg:[@media(max-height:760px)]:w-[min(90vw,126vh)]"
          >
            <div className="ship-in absolute inset-0">
              <Image
                data-front
                src={depan}
                alt="Kapal pesiar LTE Cruise dalam bentuk 3D"
                fill
                priority
                quality={85}
                sizes="(min-width: 1024px) 96vw, 140vw"
                className="object-contain"
              />
              <canvas ref={canvasRef} width={1280} height={537} aria-hidden="true" className="absolute inset-0 hidden h-full w-full opacity-0 lg:block" />
              <Image
                data-side
                src={sisi}
                alt=""
                aria-hidden="true"
                fill
                quality={85}
                sizes="(min-width: 1024px) 96vw, 1px"
                className="hidden object-contain opacity-0 lg:block"
              />
            </div>
            <div data-decks className="invisible absolute inset-0 hidden opacity-0 lg:block">
              <Zones active={active} onSelect={setActive} />
            </div>
          </div>
          <SeaStrip className="bottom-0 z-[2] h-10 text-signal-dark lg:hidden" drift="16s" />

          {/* Laut naik menjadi panel penjelasan di layar lebar. */}
          <div data-sea className="absolute inset-x-0 bottom-0 z-[2] hidden h-[40vh] min-h-[19.5rem] translate-y-[83%] bg-white lg:block">
            <SeaStrip className="-top-9 h-10 text-white/35" drift="24s" />
            <SeaStrip className="-top-5 h-6 text-white" drift="15s" />
          </div>
        </div>

        <div data-decks className="invisible absolute inset-x-0 bottom-0 z-[3] hidden h-[40vh] min-h-[19.5rem] opacity-0 lg:block" data-tone="light">
          <DeckPanel active={active} onSelect={setActive} />
        </div>
        <div data-decks className="page-x invisible absolute inset-x-0 top-[6.25rem] z-[3] mx-auto hidden max-w-page opacity-0 lg:block">
          <h2 className="wide text-title">Di bagian mana Anda akan bekerja?</h2>
          <p className="mt-1.5 text-sky-100">Pilih departemen, atau klik bagian kapalnya.</p>
        </div>
      </div>

      {/* Layar kecil: adegan kedua berdiri sendiri. */}
      <div className="bg-white text-hull lg:hidden" data-tone="light">
        <div className="bg-signal-dark pt-10 text-white" data-tone="dark">
          <h2 className="wide page-x text-title">Di bagian mana Anda akan bekerja?</h2>
          <div className="relative mt-4 overflow-hidden">
            <div className="relative ml-[-3%] aspect-[1/0.42] w-[106%]">
              <Image src={sisi} alt="Kapal pesiar tampak samping" fill sizes="106vw" className="object-contain" />
              <Zones active={active} onSelect={setActive} />
            </div>
            <SeaStrip className="bottom-0 h-7 text-white" drift="16s" />
          </div>
        </div>
        <DeckPanel active={active} onSelect={setActive} />
      </div>
    </section>
  );
}

interface DeckProps {
  active: number;
  onSelect: (index: number) => void;
}

/** Bidang yang bisa dipilih langsung di badan kapal. */
function Zones({ active, onSelect }: DeckProps) {
  return (
    <>
      {DECKS.map((deck, i) => {
        const on = i === active;
        const [x, y, w, h] = deck.zone;
        return (
          <button
            key={deck.key}
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onSelect(i)}
            className="group absolute"
            style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }}
          >
            <span
              className={`absolute -inset-1 rounded-lg border-2 transition-[opacity,background-color] duration-300 ${
                on ? 'border-white bg-signal-soft/30 opacity-100' : 'border-white/80 opacity-0 group-hover:opacity-70'
              }`}
            />
            <span
              className={`pointer-events-none absolute bottom-[calc(100%+0.6rem)] left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-signal transition-[opacity,transform] duration-300 ease-hoist ${
                on ? 'opacity-100' : 'translate-y-1 opacity-0'
              }`}
            >
              {deck.place}
            </span>
          </button>
        );
      })}
    </>
  );
}

/** Penjelasan departemen yang dipilih, di permukaan laut putih. */
function DeckPanel({ active, onSelect }: DeckProps) {
  const deck = DECKS[active];
  return (
    <div className="page-x mx-auto max-w-page pb-12 pt-3 text-hull lg:flex lg:h-full lg:flex-col lg:pb-6 lg:pt-2">
      <div role="tablist" aria-label="Departemen" className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto border-b border-line px-5 lg:mx-0 lg:justify-between lg:px-0">
        {DECKS.map((item, i) => {
          const on = i === active;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={on}
              tabIndex={on ? 0 : -1}
              onClick={(event) => {
                onSelect(i);
                event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
              }}
              onKeyDown={(event) => {
                const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
                if (!step) return;
                event.preventDefault();
                const next = (i + step + DECKS.length) % DECKS.length;
                onSelect(next);
                (event.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus({ preventScroll: true });
              }}
              className={`relative min-h-[52px] shrink-0 whitespace-nowrap rounded-lg px-3 focus-visible:!-outline-offset-[3px] text-[1.0625rem] font-semibold transition-colors duration-200 lg:px-1 ${
                on ? 'text-signal' : 'text-ink-2 hover:text-hull'
              }`}
            >
              {item.name}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-signal transition-[transform,opacity] duration-300 ease-hoist ${
                  on ? 'scale-x-100 opacity-100' : 'scale-x-50 opacity-0'
                }`}
              />
            </button>
          );
        })}
      </div>

      <div
        key={deck.key}
        role="tabpanel"
        aria-label={deck.name}
        className="settle-in mt-6 grid gap-x-10 gap-y-5 lg:mt-0 lg:flex-1 lg:grid-cols-[minmax(9rem,12rem)_1.1fr_1fr_auto] lg:items-center"
      >
        <ObjectArt
          object={DEPARTMENT_OBJECT[deck.key].object}
          inset="inset-0"
          className="mx-auto aspect-square w-44 lg:mx-0 lg:h-full lg:max-h-[13rem] lg:w-full"
          sizes="200px"
        />
        <p className="max-w-[26rem] text-lg leading-relaxed text-ink-2">{deck.tasks}</p>
        <blockquote lang="en" className="max-w-[24rem] border-l-[3px] border-signal pl-5 text-xl font-medium leading-snug tracking-[-0.015em]">
          “{deck.phrase}”
        </blockquote>
        <Link href="#paket" className="btn btn-ghost justify-self-start">
          Latihan di {deck.tests}
        </Link>
      </div>
    </div>
  );
}
