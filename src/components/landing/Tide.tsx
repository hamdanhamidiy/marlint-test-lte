'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import SignalFlag from '@/components/signal/SignalFlag';
import ShipArt from '@/components/fleet/ShipArt';
import SeaLayer from '@/components/fleet/Sea';
import CertificateSheet from '@/components/certificate/CertificateSheet';
import HoistText from '@/components/motion/HoistText';
import { gsap, MOTION_OK } from '@/components/motion/gsap';
import { CEFR_SCALE, EXAM_FORMAT, levelForScore } from '@/lib/packages';

/** Skala papan pasang: skor 0 di 8% tinggi panel, skor 100 di 74%. */
const BASE = 8;
const RISE = 66;
const heightAt = (score: number) => BASE + (score / 100) * RISE;
const PASS = EXAM_FORMAT.passing;

export default function Tide() {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const [score, setScore] = useState(74);
  const [code, setCode] = useState('');

  const level = levelForScore(score);
  const passed = score >= PASS;
  const letter = level.code.charAt(0);
  const digit = level.code.charAt(1);

  // Air naik sekali saat panel pertama kali terlihat.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tide = { value: 38 };
      setScore(38);
      const tween = gsap.to(tide, {
        value: 76,
        duration: 3.4,
        ease: 'power1.inOut',
        scrollTrigger: { trigger: panel, start: 'top 62%', once: true },
        onUpdate: () => {
          if (touched.current) tween.kill();
          else setScore(Math.round(tide.value));
        },
      });
    });
    return () => mm.revert();
  }, []);

  const change = (value: number) => {
    touched.current = true;
    setScore(Math.max(0, Math.min(100, Math.round(value))));
  };

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || (event.type === 'pointermove' && event.buttons !== 1)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const percent = ((rect.bottom - event.clientY) / rect.height) * 100;
    change(((percent - BASE) / RISE) * 100);
  };

  // Lembar contoh sedikit miring mengikuti kursor.
  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card || event.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(1400px) rotateY(${x * 11}deg) rotateX(${-y * 9}deg)`;
  };

  return (
    <section id="sertifikat" data-tone="dark" className="bg-hull text-white">
      <div className="page-x mx-auto max-w-page py-24 lg:py-40">
        <div className="grid gap-x-8 gap-y-6 lg:grid-cols-12 lg:items-end">
          <HoistText className="wide text-display font-bold lg:col-span-8">
            {`Skor ${PASS}, kapal Anda berangkat.`}
          </HoistText>
          <p className="max-w-[34rem] text-lead text-sky-200 lg:col-span-4">
            Geser skornya. Di bawah {PASS} kapal masih kandas. Mulai {PASS}, sertifikat terbit otomatis.
          </p>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-10 lg:mt-20 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div
              ref={panelRef}
              onPointerDown={drag}
              onPointerMove={drag}
              data-cursor-label="Geser air"
              className="relative h-[24rem] select-none overflow-hidden bg-sky-200 text-hull sm:h-[31rem] lg:h-[36rem]"
              style={
                {
                  '--water': `${heightAt(score)}%`,
                  backgroundImage: 'linear-gradient(rgb(var(--sky-300)), rgb(var(--sky-100)) 80%)',
                } as React.CSSProperties
              }
            >
              <SeaLayer
                className="bottom-0 h-[calc(var(--water)+2.4%)] transition-[height] duration-300 ease-out"
                fill="#5FA3DF"
                length={230}
                swell={6}
                period={13}
                reverse
              />

              {/* Gosong pasir. Puncaknya setinggi lunas kapal pada skor 70. */}
              <svg
                viewBox="0 0 1000 560"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path d="M0 560V548C150 540 250 470 350 380C420 316 470 286 560 285.6H860C930 286 960 300 1000 330V560Z" fill="#E8C56B" />
                <path d="M0 560V554C170 548 290 500 390 418C460 360 500 336 580 336H850C920 336 960 350 1000 380V560Z" fill="#D9B152" />
                <path d="M120 560C290 540 380 480 460 432C520 396 560 390 640 390H830C900 392 950 404 1000 430V560Z" fill="#C79D3F" />
              </svg>

              <div
                className="absolute left-[41%] w-[52%] transition-[bottom] duration-300 ease-out"
                style={{ bottom: `max(${heightAt(PASS) - 5}%, calc(var(--water) - 5%))` }}
              >
                <div
                  className="origin-[62%_100%] transition-transform duration-1000 ease-hoist"
                  style={{ transform: passed ? 'rotate(0deg)' : 'rotate(5.5deg) translateY(1.5%)' }}
                >
                  <div className={passed ? 'ship-bob' : ''}>
                    <ShipArt number={1} className="block w-full" style={{ marginBottom: '-1.5%' }} />
                  </div>
                </div>
              </div>

              <SeaLayer
                className="bottom-0 h-[var(--water)] transition-[height] duration-300 ease-out"
                fill="rgb(20 92 176 / 0.8)"
                length={170}
                swell={6}
                period={9}
              />

              {/* Batas lulus */}
              <div
                className="absolute inset-x-0 border-t-2 border-dashed border-hull/70"
                style={{ bottom: `${heightAt(PASS)}%` }}
              >
                <span className="absolute bottom-1 left-[24%] hidden text-sm font-semibold sm:block">
                  Batas lulus {PASS}
                </span>
              </div>

              {/* Papan pasang surut */}
              <div className="absolute bottom-0 left-[4%] w-[3.2rem] bg-white sm:left-[6%] sm:w-[4.2rem]" style={{ height: `${BASE + RISE + 3}%` }}>
                {Array.from({ length: 11 }, (_, i) => (
                  <span
                    key={i}
                    className="absolute inset-x-0 flex items-end justify-between"
                    style={{ bottom: `${(heightAt(i * 10) / (BASE + RISE + 3)) * 100}%` }}
                  >
                    <span className="font-data translate-y-1/2 pl-1.5 text-2xs font-bold leading-none sm:text-xs">{i * 10}</span>
                    <span className={`h-[3px] ${i % 2 ? 'w-[26%]' : 'w-[42%]'} ${i * 10 >= PASS ? 'bg-flagred' : 'bg-hull'}`} />
                  </span>
                ))}
              </div>
              {CEFR_SCALE.map((item, i) => {
                const top = i < CEFR_SCALE.length - 1 ? CEFR_SCALE[i + 1].min : 100;
                const on = item.code === level.code;
                return (
                  <span
                    key={item.code}
                    className={`semiwide absolute left-[calc(4%+3.9rem)] translate-y-1/2 px-1.5 py-0.5 text-sm font-bold transition-colors duration-300 sm:left-[calc(6%+5.1rem)] sm:text-base ${
                      on ? 'bg-buoy text-hull' : score >= item.min ? 'text-white' : 'text-hull'
                    }`}
                    style={{ bottom: `${heightAt((item.min + top) / 2)}%` }}
                  >
                    {item.code}
                  </span>
                );
              })}
            </div>

            <div className="mt-6">
              <label htmlFor="skor" className="flex items-baseline justify-between text-sm font-semibold">
                <span>Skor</span>
                <span className="font-data text-sky-200">0 sampai 100</span>
              </label>
              <input
                id="skor"
                type="range"
                min={0}
                max={100}
                step={1}
                value={score}
                onChange={(event) => change(Number(event.target.value))}
                aria-valuetext={`Skor ${score}, level ${level.code}, ${passed ? 'lulus' : 'belum lulus'}`}
                className="tide-range mt-1 w-full"
                style={{ '--fill': `${score}%` } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pl-6">
            <div>
              <p className="wide font-data text-[clamp(5.5rem,10vw,11rem)] font-bold leading-[0.82] tracking-[-0.055em]">
                {score}
              </p>
              <div className="mt-8 flex items-center gap-4">
                <span className="flex gap-1.5">
                  <SignalFlag code={letter} className="h-14 w-auto" />
                  <SignalFlag code={digit} className="h-14 w-auto" />
                </span>
                <p>
                  <span className="semiwide block text-2xl font-bold tracking-[-0.02em]">{level.code}</span>
                  <span className="text-sky-200" lang="en">
                    {level.name}
                  </span>
                </p>
              </div>
            </div>
            <div className="border-t border-white/25 pt-6" aria-live="polite">
              <p className="text-xl font-semibold">{passed ? 'Lulus' : 'Belum lulus'}</p>
              <p className="mt-2 max-w-[26rem] text-sky-200">
                {passed
                  ? 'Sertifikat langsung ada di portal Anda, lengkap dengan nomor dan kode QR.'
                  : 'Pembahasan tiap soal tetap terbuka, jadi Anda tahu bagian mana yang perlu dilatih.'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-24 grid items-center gap-x-8 gap-y-12 lg:mt-40 lg:grid-cols-12">
          <div
            className="lg:col-span-7"
            onPointerMove={tilt}
            onPointerLeave={() => {
              if (cardRef.current) cardRef.current.style.transform = '';
            }}
          >
            <div ref={cardRef} className="transition-transform duration-500 ease-hoist">
              <CertificateSheet
                sample
                name="Nama Peserta"
                assessment="Test 1: Cruise Hospitality & Maritime English"
                score={78}
                level="B2"
                issued="25 December 2026"
                number="LTE-MAR-01-2026-CONTOH"
                verifyUrl="https://marlint-test-lte-eight.vercel.app/verify"
              />
            </div>
          </div>
          <div className="lg:col-span-4 lg:col-start-9">
            <h3 className="wide text-title font-bold">Agensi bisa mengeceknya sendiri.</h3>
            <p className="mt-5 text-lead text-sky-200">
              Pindai QR di lembar sertifikat atau ketik nomornya di sini. Tidak perlu punya akun.
            </p>
            <form
              className="mt-8"
              onSubmit={(event) => {
                event.preventDefault();
                const value = code.trim();
                router.push(value ? `/verify?code=${encodeURIComponent(value)}` : '/verify');
              }}
            >
              <label htmlFor="nomor-sertifikat" className="block text-sm font-semibold">
                Nomor sertifikat
              </label>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <input
                  id="nomor-sertifikat"
                  type="text"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="LTE-MAR-01-2026-…"
                  className="field font-data min-w-0 flex-1 uppercase placeholder:normal-case"
                />
                <button type="submit" className="btn shrink-0">
                  Cek sertifikat
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
