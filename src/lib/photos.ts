import type { StaticImageData } from 'next/image';
import type { Department } from '@/lib/packages';
import bar from '../../public/images/foto/bar.webp';
import belajar from '../../public/images/foto/belajar.webp';
import concierge from '../../public/images/foto/concierge.webp';
import dapur from '../../public/images/foto/dapur.webp';
import galley from '../../public/images/foto/galley.webp';
import higiene from '../../public/images/foto/higiene.webp';
import kabin from '../../public/images/foto/kabin.webp';
import kapal from '../../public/images/foto/kapal.webp';
import kruBartender from '../../public/images/foto/kru-bartender.webp';
import kruChef from '../../public/images/foto/kru-chef.webp';
import kruConcierge from '../../public/images/foto/kru-concierge.webp';
import kruSteward from '../../public/images/foto/kru-towels.webp';
import kruWaiter from '../../public/images/foto/kru-waiter.webp';
import laut from '../../public/images/foto/laut.webp';
import layanan from '../../public/images/foto/layanan.webp';
import linen from '../../public/images/foto/linen.webp';
import mencatat from '../../public/images/foto/mencatat.webp';
import promenade from '../../public/images/foto/promenade.webp';
import resepsi from '../../public/images/foto/resepsi.webp';
import restoran from '../../public/images/foto/restoran.webp';
import sekoci from '../../public/images/foto/sekoci.webp';
import senja from '../../public/images/foto/senja.webp';
import tamu from '../../public/images/foto/tamu.webp';

/**
 * Semua foto berasal dari Pexels (lisensi bebas pakai); daftar sumbernya ada di
 * `public/images/foto/SUMBER.md`. Orang di foto adalah model, bukan siswa LTE.
 */
export interface Photo {
  src: StaticImageData;
  alt: string;
  /** Titik yang harus tetap terlihat saat foto dipotong. */
  focus?: string;
}

export type PhotoKey =
  | Department
  | 'sea'
  | 'promenade'
  | 'sunset'
  | 'linen'
  | 'kitchen'
  | 'room-service'
  | 'study'
  | 'notes';

export const PHOTOS: Record<PhotoKey, Photo> = {
  hospitality: { src: concierge, alt: 'Petugas concierge berseragam menyambut tamu', focus: '52% 22%' },
  housekeeping: { src: kabin, alt: 'Petugas housekeeping merapikan bantal di kamar tamu', focus: '38% 13%' },
  galley: { src: galley, alt: 'Juru masak bertopi chef bekerja di dapur profesional', focus: '62% 78%' },
  restaurant: { src: restoran, alt: 'Pelayan berkemeja putih membawa nampan berisi buah dan jus', focus: '44% 60%' },
  bar: { src: bar, alt: 'Bartender menuang minuman ke gelas di meja bar', focus: '64% 40%' },
  'front-office': { src: resepsi, alt: 'Tamu berbicara dengan staf di meja check-in', focus: '46% 60%' },
  safety: { src: sekoci, alt: 'Deretan sekoci kuning di sisi kapal pesiar', focus: '58% 40%' },
  service: { src: tamu, alt: 'Pelayan tersenyum mendengarkan tamu di meja', focus: '58% 40%' },
  hygiene: { src: higiene, alt: 'Juru masak memakai sarung tangan sebelum bekerja', focus: '46% 45%' },
  final: { src: belajar, alt: 'Peserta memakai headphone di depan laptop', focus: '50% 45%' },
  sea: { src: laut, alt: 'Kapal pesiar di laut biru tua, dilihat dari udara', focus: '53% 52%' },
  promenade: { src: promenade, alt: 'Dek promenade kapal pesiar di samping laut', focus: '46% 50%' },
  sunset: { src: senja, alt: 'Kapal pesiar berlayar menjelang matahari terbenam', focus: '45% 50%' },
  linen: { src: linen, alt: 'Petugas housekeeping membawa tumpukan handuk putih', focus: '48% 50%' },
  kitchen: { src: dapur, alt: 'Chef menata hidangan di piring', focus: '55% 60%' },
  'room-service': { src: layanan, alt: 'Petugas mengetuk pintu kamar sambil membawa troli makan malam', focus: '52% 40%' },
  study: { src: belajar, alt: 'Peserta memakai headphone di depan laptop', focus: '50% 45%' },
  notes: { src: mencatat, alt: 'Peserta memakai headphone sambil mencatat', focus: '40% 40%' },
};

/** Potongan tanpa latar: kapal dari udara dan kru. */
export const SHIP = kapal;

export const CREW = {
  waiter: { src: kruWaiter, alt: 'Pelayan restoran membawa nampan' },
  bartender: { src: kruBartender, alt: 'Bartender menuang minuman' },
  concierge: { src: kruConcierge, alt: 'Petugas concierge berseragam' },
  steward: { src: kruSteward, alt: 'Cabin steward membawa handuk' },
  chef: { src: kruChef, alt: 'Juru masak bertopi chef' },
} satisfies Record<string, Photo>;

export type CrewKey = keyof typeof CREW;
