import type { ComponentType } from 'react';
import {
  HospitalityIcon,
  FoodBeverageIcon,
  HousekeepingIcon,
  CulinaryGalleyIcon,
  NavigationIcon,
  MaritimeSafetyIcon,
  ListeningIcon,
  type MaritimeIconProps,
} from '@/components/icons/maritime';

export interface AssessmentVisualMeta {
  image: string;
  alt: string;
  categoryLabel: string;
  filterKey: 'fb' | 'housekeeping' | 'culinary';
  icon: ComponentType<MaritimeIconProps>;
  focusSummary: string;
}

export const ASSESSMENT_MEDIA: Record<number, AssessmentVisualMeta> = {
  1: {
    image: '/images/assessments/test-1-hospitality.jpg',
    alt: 'Lobby perhotelan mewah standar kapal pesiar internasional',
    categoryLabel: 'Foundation · Hospitality',
    filterKey: 'fb',
    icon: HospitalityIcon,
    focusSummary: 'Dasar komunikasi perhotelan, kosakata kapal, dan orientasi kru pemula.',
  },
  2: {
    image: '/images/assessments/test-2-dining-service.jpg',
    alt: 'Ruang makan formal kapal pesiar dengan penataan meja fine dining',
    categoryLabel: 'F&B Service & Bar',
    filterKey: 'fb',
    icon: FoodBeverageIcon,
    focusSummary: 'Etika layanan ruang makan, pemesanan menu, dan komunikasi tamu F&B.',
  },
  3: {
    image: '/images/assessments/test-3-bridge.jpg',
    alt: 'Anjungan navigasi kapal dengan instrumen komunikasi maritim',
    categoryLabel: 'F&B & Communication',
    filterKey: 'fb',
    icon: NavigationIcon,
    focusSummary: 'Dialog interaktif layanan tamu, koordinasi kru, dan prosedur komunikasi.',
  },
  4: {
    image: '/images/assessments/test-4-cabin-housekeeping.jpg',
    alt: 'Suite kabin hotel dan area istirahat bersih standar kapal pesiar',
    categoryLabel: 'Housekeeping & Laundry',
    filterKey: 'housekeeping',
    icon: HousekeepingIcon,
    focusSummary: 'Terminologi tata graha kabin, linen, laundry, dan kebersihan area publik.',
  },
  5: {
    image: '/images/maritime/story-safety-smcp.jpg',
    alt: 'Geladak keselamatan dan sekoci kapal pesiar standar SOLAS',
    categoryLabel: 'Housekeeping & Safety',
    filterKey: 'housekeeping',
    icon: MaritimeSafetyIcon,
    focusSummary: 'Prosedur keselamatan geladak, briefing darurat, dan standar hospitality.',
  },
  6: {
    image: '/images/assessments/test-6-culinary-galley.jpg',
    alt: 'Tim chef profesional berkoordinasi di dapur kuliner internasional',
    categoryLabel: 'Culinary & Galley',
    filterKey: 'culinary',
    icon: CulinaryGalleyIcon,
    focusSummary: 'Kosakata dapur kapal, koordinasi brigade galley, dan persiapan hidangan.',
  },
  7: {
    image: '/images/assessments/test-7-beverage-bar.jpg',
    alt: 'Barista dan layanan minuman profesional di area bar hospitality',
    categoryLabel: 'Beverage & Barista',
    filterKey: 'fb',
    icon: FoodBeverageIcon,
    focusSummary: 'Layanan bar, kopi spesialti, wine pairing, dan dialog lounge kapal pesiar.',
  },
  8: {
    image: '/images/assessments/test-8-food-sanitation.jpg',
    alt: 'Dapur galley kapal berbahan stainless steel untuk sanitasi makanan',
    categoryLabel: 'Food Safety & Galley',
    filterKey: 'culinary',
    icon: CulinaryGalleyIcon,
    focusSummary: 'Protokol HACCP, sanitasi bahan makanan, dan kepatuhan audit galley.',
  },
  9: {
    image: '/images/assessments/test-9-guest-relations.jpg',
    alt: 'Meja resepsionis dan layanan concierge resor hospitality mewah',
    categoryLabel: 'Cabin & Guest Relations',
    filterKey: 'housekeeping',
    icon: HospitalityIcon,
    focusSummary: 'Penanganan keluhan tamu, layanan concierge, dan komunikasi kabin VIP.',
  },
  10: {
    image: '/images/assessments/test-10-maritime-master.jpg',
    alt: 'Grand Lobby kapal pesiar samudra internasional kelas master',
    categoryLabel: 'Comprehensive Master',
    filterKey: 'culinary',
    icon: ListeningIcon,
    focusSummary: 'Evaluasi komprehensif seluruh departemen kapal pesiar dan komunikasi SMCP.',
  },
};

export function getAssessmentMedia(testNumber: number): AssessmentVisualMeta {
  return ASSESSMENT_MEDIA[testNumber] || ASSESSMENT_MEDIA[1];
}

export function getArticleImage(category?: string, id?: string): { src: string; alt: string } {
  const cat = (category || '').toLowerCase();
  if (cat.includes('radio') || cat.includes('communication') || id === 'art-1') {
    return {
      src: '/images/maritime/story-listening-cbt.jpg',
      alt: 'Komunikasi radio VHF dan navigasi anjungan kapal',
    };
  }
  if (cat.includes('vocab') || id === 'art-2') {
    return {
      src: '/images/assessments/test-2-deck-engine.jpg',
      alt: 'Peralatan teknis geladak dan kamar mesin kapal',
    };
  }
  if (cat.includes('grammar') || cat.includes('navig') || id === 'art-3') {
    return {
      src: '/images/assessments/test-3-bridge.jpg',
      alt: 'Instrumen arah navigasi di ruang kemudi kapal',
    };
  }
  return {
    src: '/images/maritime/story-safety-smcp.jpg',
    alt: 'Peralatan keselamatan jiwa dan prosedur darurat kapal pesiar',
  };
}
