'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MaritimeDashboardIcon,
  AssessmentIcon,
  ListeningIcon,
  MaritimeCertificateIcon,
  SMCPBookIcon,
  NavigationIcon,
} from '@/components/icons/maritime';

gsap.registerPlugin(ScrollTrigger);

/**
 * MARLINT TEST LTE — V6 SIGNATURE MOTION SYSTEM
 * Coordinated GSAP + ScrollTrigger primitives inspired by premium editorial choreography:
 * - Motion 01: FloatingMaritimeIcons (coordinated maritime icon assembly around hero)
 * - Motion 02: EditorialImageMask (clip-path + scale layered photographic reveal)
 * - Motion 05/06: SVG stroke drawing & compass needle calibration
 *
 * All animations strictly respect prefers-reduced-motion, clean up via gsap.context(),
 * never block content visibility if JS fails, and never re-run on realtime data refreshes.
 */

interface FloatingMaritimeIconsProps {
  className?: string;
}

const FLOATING_ICON_SPECS = [
  {
    id: 'compass',
    Icon: MaritimeDashboardIcon,
    position: 'top-3 right-[44%]',
    fromX: -14,
    fromY: -12,
    fromRotate: -16,
    accent: false,
  },
  {
    id: 'assessment',
    Icon: AssessmentIcon,
    position: 'bottom-4 right-[45%]',
    fromX: -10,
    fromY: 14,
    fromRotate: 12,
    accent: false,
  },
  {
    id: 'listening',
    Icon: ListeningIcon,
    position: 'top-4 right-4',
    fromX: 16,
    fromY: -10,
    fromRotate: 14,
    accent: true,
  },
  {
    id: 'certificate',
    Icon: MaritimeCertificateIcon,
    position: 'bottom-4 right-4',
    fromX: 14,
    fromY: 12,
    fromRotate: -12,
    accent: false,
  },
  {
    id: 'handbook',
    Icon: SMCPBookIcon,
    position: 'top-1/2 -translate-y-1/2 right-[47%]',
    fromX: -18,
    fromY: 4,
    fromRotate: -10,
    accent: false,
  },
  {
    id: 'helm',
    Icon: NavigationIcon,
    position: 'bottom-12 right-[40%]',
    fromX: 8,
    fromY: 16,
    fromRotate: 18,
    accent: true,
  },
] as const;

/**
 * Motion 01 — Floating Maritime Icon Assembly
 * Custom nautical icons assemble into structured architectural anchor coordinates
 * around the hero focal frame without obstructing headlines or CTAs.
 */
export function FloatingMaritimeIcons({ className = '' }: FloatingMaritimeIconsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current || !containerRef.current || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAnimated.current = true;
      return;
    }

    hasAnimated.current = true;
    const ctx = gsap.context(() => {
      const nodes = containerRef.current?.querySelectorAll<HTMLElement>('[data-float-icon]');
      if (!nodes || nodes.length === 0) return;

      nodes.forEach((node, idx) => {
        const fx = Number(node.dataset.fx || 0);
        const fy = Number(node.dataset.fy || 0);
        const fr = Number(node.dataset.fr || 0);

        gsap.fromTo(
          node,
          { x: fx, y: fy, rotate: fr, scale: 0.78, opacity: 0 },
          {
            x: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            opacity: 1,
            duration: 0.62,
            delay: 0.14 + idx * 0.055,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none hidden xl:block absolute inset-0 z-10 overflow-hidden ${className}`}
    >
      {FLOATING_ICON_SPECS.slice(0, 4).map(({ id, Icon, position, fromX, fromY, fromRotate, accent }) => (
        <div
          key={id}
          data-float-icon={id}
          data-fx={fromX}
          data-fy={fromY}
          data-fr={fromRotate}
          className={`absolute ${position} w-8 h-8 rounded-md flex items-center justify-center backdrop-blur-[2px] border transition-colors ${
            accent
              ? 'bg-[#101D42]/75 border-[#D8B66B]/45 text-[#D8B66B]'
              : 'bg-white/[0.12] border-white/25 text-white/90'
          }`}
        >
          <Icon size={15} />
        </div>
      ))}
    </div>
  );
}

interface EditorialImageMaskProps {
  children: React.ReactNode;
  className?: string;
  direction?: 'left' | 'bottom' | 'right';
  delay?: number;
  useScrollTrigger?: boolean;
}

/**
 * Motion 02 — Layered Editorial Image Reveal
 * Clip-path wipe + inner image scale settle without causing any layout shift.
 */
export function EditorialImageMask({
  children,
  className = '',
  direction = 'bottom',
  delay = 0,
  useScrollTrigger = true,
}: EditorialImageMaskProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (hasAnimated.current || !wrapRef.current || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasAnimated.current = true;
      return;
    }

    hasAnimated.current = true;
    const el = wrapRef.current;
    const img = el.querySelector('img');

    const initialClip =
      direction === 'left'
        ? 'inset(0% 0% 0% 10%)'
        : direction === 'right'
        ? 'inset(0% 10% 0% 0%)'
        : 'inset(8% 0% 0% 0%)';

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        delay,
        ...(useScrollTrigger
          ? {
              scrollTrigger: {
                trigger: el,
                start: 'top 90%',
                once: true,
              },
            }
          : {}),
      });

      tl.fromTo(
        el,
        { clipPath: initialClip, opacity: 0.65 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          opacity: 1,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
        }
      );

      if (img) {
        tl.fromTo(
          img,
          { scale: 1.07 },
          {
            scale: 1,
            duration: 0.78,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0
        );
      }
    }, wrapRef);

    return () => ctx.revert();
  }, [delay, direction, useScrollTrigger]);

  return (
    <div ref={wrapRef} className={`relative overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
