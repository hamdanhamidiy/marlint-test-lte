import type { StaticImageData } from 'next/image';
import type { Department } from '@/lib/packages';
import bar from '../../public/images/photos/bar.webp';
import bow from '../../public/images/photos/bow.webp';
import briefing from '../../public/images/photos/briefing.webp';
import frontOffice from '../../public/images/photos/front-office.webp';
import galley from '../../public/images/photos/galley.webp';
import housekeeping from '../../public/images/photos/housekeeping.webp';
import hygiene from '../../public/images/photos/hygiene.webp';
import kitchenPass from '../../public/images/photos/kitchen-pass.webp';
import linen from '../../public/images/photos/linen.webp';
import restaurant from '../../public/images/photos/restaurant.webp';
import safety from '../../public/images/photos/safety.webp';
import service from '../../public/images/photos/service.webp';
import ship from '../../public/images/photos/ship.webp';

export interface Photo {
  src: StaticImageData;
  alt: string;
  /** Titik yang harus tetap terlihat saat foto dipotong. */
  focus?: string;
}

export type PhotoKey = Department | 'briefing' | 'linen' | 'kitchen' | 'bow';

export const PHOTOS: Record<PhotoKey, Photo> = {
  hospitality: { src: ship, alt: 'Kapal pesiar putih berlayar di laut biru saat matahari rendah', focus: '66% 50%' },
  housekeeping: { src: housekeeping, alt: 'Petugas housekeeping merapikan tempat tidur kabin berbalkon laut', focus: '52% 50%' },
  galley: { src: galley, alt: 'Dua chef menata hidangan di galley kapal', focus: '52% 40%' },
  restaurant: { src: restaurant, alt: 'Waiter menyajikan hidangan untuk dua tamu di restoran kapal', focus: '60% 40%' },
  bar: { src: bar, alt: 'Bartender menuang koktail di bar dengan pemandangan laut', focus: '62% 40%' },
  'front-office': { src: frontOffice, alt: 'Staf guest services melayani tamu di meja resepsionis kapal', focus: '66% 45%' },
  safety: { src: safety, alt: 'Sekoci kuning tergantung di sisi kapal pesiar', focus: '42% 45%' },
  service: { src: service, alt: 'Steward menyerahkan handuk bersih kepada tamu di pintu kabin', focus: '50% 40%' },
  hygiene: { src: hygiene, alt: 'Kru dapur bersarung tangan membersihkan meja kerja galley', focus: '66% 40%' },
  final: { src: briefing, alt: 'Tiga kru hotel berdiskusi di koridor kapal', focus: '50% 40%' },
  briefing: { src: briefing, alt: 'Tiga kru hotel berdiskusi di koridor kapal', focus: '50% 40%' },
  linen: { src: linen, alt: 'Petugas linen melipat handuk di ruang laundry kapal', focus: '66% 40%' },
  kitchen: { src: kitchenPass, alt: 'Tim dapur menata piring di galley kapal yang sibuk', focus: '60% 40%' },
  bow: { src: bow, alt: 'Dek kapal pesiar dan laut toska berbuih, dilihat dari atas', focus: '50% 60%' },
};
