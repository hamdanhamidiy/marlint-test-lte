import { departmentImage } from '@/components/illustrations/DepartmentArt';

/** Ilustrasi pendamping materi, dipilih dari kategorinya. */
export function getArticleImage(category?: string, id?: string): { src: string; alt: string } {
  const cat = (category || '').toLowerCase();
  if (cat.includes('listen') || cat.includes('communication') || id === 'art-1') return departmentImage('service');
  if (cat.includes('vocab') || id === 'art-2') return departmentImage('galley');
  if (cat.includes('grammar') || id === 'art-3') return departmentImage('front-office');
  if (cat.includes('safety')) return departmentImage('safety');
  return departmentImage('hospitality');
}
