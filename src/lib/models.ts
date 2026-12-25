import type { ModelKey } from '@/components/three/model';
import { getPackage, type Department } from '@/lib/packages';

/** Benda 3D yang mewakili tiap departemen. */
const MODELS: Record<Department, ModelKey> = {
  hospitality: 'bell',
  housekeeping: 'towels',
  galley: 'toque',
  restaurant: 'cloche',
  bar: 'cocktail',
  'front-office': 'suitcase',
  safety: 'lifering',
  service: 'speech',
  hygiene: 'soap',
  final: 'headphones',
};

export const modelForPackage = (number: number): ModelKey => MODELS[getPackage(number).department];
