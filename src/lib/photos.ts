import type { StaticImageData } from 'next/image';
import type { Department } from '@/lib/packages';
import kapal from '../../public/images/foto/kapal.webp';
import kruBartender from '../../public/images/foto/kru-bartender.webp';
import kruChef from '../../public/images/foto/kru-chef.webp';
import kruConcierge from '../../public/images/foto/kru-concierge.webp';
import kruSteward from '../../public/images/foto/kru-towels.webp';
import kruWaiter from '../../public/images/foto/kru-waiter.webp';
import laut from '../../public/images/foto/laut.webp';
import promenade from '../../public/images/foto/promenade.webp';
import senja from '../../public/images/foto/senja.webp';
import housekeeping from '../../public/images/kru/housekeeping.webp';
import restoran from '../../public/images/kru/restoran.webp';
import bar from '../../public/images/kru/bar.webp';
import frontOffice from '../../public/images/kru/front-office.webp';
import galley from '../../public/images/kru/galley.webp';
import keselamatan from '../../public/images/kru/keselamatan.webp';
import test1 from '../../public/images/kru/test-1.webp';
import test2 from '../../public/images/kru/test-2.webp';
import test3 from '../../public/images/kru/test-3.webp';
import test4 from '../../public/images/kru/test-4.webp';
import test5 from '../../public/images/kru/test-5.webp';
import test6 from '../../public/images/kru/test-6.webp';
import test7 from '../../public/images/kru/test-7.webp';
import test8 from '../../public/images/kru/test-8.webp';
import test9 from '../../public/images/kru/test-9.webp';
import test10 from '../../public/images/kru/test-10.webp';

/**
 * Foto kru di `images/kru` dibuat dengan AI, foto kapal dan potongan kru di
 * `images/foto` dari Pexels. Keduanya bukan siswa LTE Cruise.
 */
export interface Photo {
  src: StaticImageData;
  alt: string;
  /** Titik yang harus tetap terlihat saat foto dipotong. */
  focus?: string;
}

type TestPhoto = `test-${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;

export type PhotoKey = Department | TestPhoto | 'sea' | 'promenade' | 'sunset';

const TESTS: Record<TestPhoto, Photo> = {
  'test-1': { src: test1, alt: 'Petugas concierge menyambut tamu di lobi kapal', focus: '50% 22%' },
  'test-2': { src: test2, alt: 'Cabin steward membawa tumpukan handuk putih', focus: '50% 22%' },
  'test-3': { src: test3, alt: 'Juru masak menumis sayuran di dapur kapal', focus: '50% 20%' },
  'test-4': { src: test4, alt: 'Pelayan membawa hidangan di restoran buffet', focus: '50% 24%' },
  'test-5': { src: test5, alt: 'Bartender menghias mocktail di bar kapal', focus: '50% 28%' },
  'test-6': { src: test6, alt: 'Petugas front office memegang tablet', focus: '50% 20%' },
  'test-7': { src: test7, alt: 'Kru memperagakan jaket pelampung di dek', focus: '50% 20%' },
  'test-8': { src: test8, alt: 'Petugas guest relations mendengarkan tamu', focus: '50% 22%' },
  'test-9': { src: test9, alt: 'Kru dapur memakai sarung tangan bersih', focus: '50% 22%' },
  'test-10': { src: test10, alt: 'Peserta ujian memakai headphone di depan laptop', focus: '50% 25%' },
};

export const PHOTOS: Record<PhotoKey, Photo> = {
  ...TESTS,
  hospitality: TESTS['test-1'],
  housekeeping: { src: housekeeping, alt: 'Petugas housekeeping merapikan bantal di kabin', focus: '50% 18%' },
  galley: { src: galley, alt: 'Juru masak menata hidangan di dapur kapal', focus: '50% 22%' },
  restaurant: { src: restoran, alt: 'Pelayan membawa nampan berisi air minum', focus: '50% 17%' },
  bar: { src: bar, alt: 'Bartender menuang mocktail ke gelas', focus: '50% 22%' },
  'front-office': { src: frontOffice, alt: 'Petugas front office menyerahkan kartu kabin', focus: '50% 25%' },
  safety: { src: keselamatan, alt: 'Kru berjaket pelampung memberi arahan di dek', focus: '50% 22%' },
  service: TESTS['test-8'],
  hygiene: TESTS['test-9'],
  final: TESTS['test-10'],
  sea: { src: laut, alt: 'Kapal pesiar di laut biru tua, dilihat dari udara', focus: '53% 52%' },
  promenade: { src: promenade, alt: 'Dek promenade kapal pesiar di samping laut', focus: '46% 50%' },
  sunset: { src: senja, alt: 'Kapal pesiar berlayar menjelang matahari terbenam', focus: '45% 50%' },
};

/** Foto kartu tiap paket ujian, berbeda dari foto kartu departemen. */
export const testPhoto = (number: number) => PHOTOS[`test-${number}` as TestPhoto] ?? PHOTOS.hospitality;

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
