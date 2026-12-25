/** Foto pendamping materi, dipilih dari kategorinya. */
export function getArticleImage(category?: string, id?: string): { src: string; alt: string } {
  const cat = (category || '').toLowerCase();
  if (cat.includes('radio') || cat.includes('communication') || id === 'art-1') {
    return { src: '/images/crew/briefing.webp', alt: 'Kru kapal pesiar sedang briefing di koridor' };
  }
  if (cat.includes('vocab') || id === 'art-2') {
    return { src: '/images/crew/galley.webp', alt: 'Dua juru masak bekerja di galley kapal' };
  }
  if (cat.includes('grammar') || cat.includes('navig') || id === 'art-3') {
    return { src: '/images/crew/kemudi.webp', alt: 'Kemudi dan kompas di anjungan kapal' };
  }
  return { src: '/images/crew/sekoci.webp', alt: 'Sekoci penolong tergantung di lambung kapal pesiar' };
}
