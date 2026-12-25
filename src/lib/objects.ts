import type { StaticImageData } from 'next/image';
import type { Department } from '@/lib/packages';
import bell from '../../public/images/3d/bell.webp';
import clipboard from '../../public/images/3d/clipboard.webp';
import cloche from '../../public/images/3d/cloche.webp';
import cocktail from '../../public/images/3d/cocktail.webp';
import headphones from '../../public/images/3d/headphones.webp';
import kapal from '../../public/images/3d/kapal.webp';
import lifering from '../../public/images/3d/lifering.webp';
import medal from '../../public/images/3d/medal.webp';
import soap from '../../public/images/3d/soap.webp';
import speech from '../../public/images/3d/speech.webp';
import suitcase from '../../public/images/3d/suitcase.webp';
import toque from '../../public/images/3d/toque.webp';
import towels from '../../public/images/3d/towels.webp';

/**
 * Aset 3D situs. Model dan rendernya dibuat sendiri dengan Blender; sumbernya
 * ada di `scripts/3d`.
 */
export const OBJECTS = {
  bell,
  clipboard,
  cloche,
  cocktail,
  headphones,
  kapal,
  lifering,
  medal,
  soap,
  speech,
  suitcase,
  toque,
  towels,
} satisfies Record<string, StaticImageData>;

export type ObjectKey = keyof typeof OBJECTS;
export type Tone = 'blue' | 'sky' | 'navy';

/** Objek dan warna panggung tiap departemen. */
export const DEPARTMENT_OBJECT: Record<Department, { object: ObjectKey; tone: Tone }> = {
  hospitality: { object: 'kapal', tone: 'blue' },
  housekeeping: { object: 'towels', tone: 'sky' },
  galley: { object: 'toque', tone: 'navy' },
  restaurant: { object: 'cloche', tone: 'blue' },
  bar: { object: 'cocktail', tone: 'sky' },
  'front-office': { object: 'suitcase', tone: 'sky' },
  safety: { object: 'lifering', tone: 'navy' },
  service: { object: 'speech', tone: 'sky' },
  hygiene: { object: 'soap', tone: 'sky' },
  final: { object: 'medal', tone: 'blue' },
};
