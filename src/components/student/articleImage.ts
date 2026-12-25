import { departmentImage } from '@/components/illustrations/DepartmentArt';
import type { PhotoKey } from '@/lib/photos';

/** Foto pendamping materi, dipilih dari kategorinya. */
export function articlePhoto(category?: string, id?: string): PhotoKey {
  const cat = (category || '').toLowerCase();
  if (cat.includes('listen') || cat.includes('communication') || id === 'art-1') return 'service';
  if (cat.includes('vocab') || id === 'art-2') return 'kitchen';
  if (cat.includes('grammar') || id === 'art-3') return 'briefing';
  if (cat.includes('safety')) return 'safety';
  return 'hospitality';
}

export function getArticleImage(category?: string, id?: string): { src: string; alt: string } {
  return departmentImage(articlePhoto(category, id));
}
