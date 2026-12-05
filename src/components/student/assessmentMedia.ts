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

/**
 * Unified V4 Human-Centered Cruise Crew Editorial Photography Registry (Tests 1-10)
 * Shared across Landing Page, Student Dashboard, Assessment Catalog, and Test Overview.
 */
export const ASSESSMENT_MEDIA: Record<number, AssessmentVisualMeta> = {
  1: {
    image: '/images/assessments/v4/test-01.jpg',
    alt: 'Kru resepsionis kapal pesiar menyambut penumpang dengan ramah di meja layanan',
    categoryLabel: 'Foundation · Hospitality',
    filterKey: 'fb',
    icon: HospitalityIcon,
    focusSummary: 'Dasar komunikasi perhotelan, penyambutan tamu, dan orientasi kru kapal pesiar.',
  },
  2: {
    image: '/images/assessments/v4/test-02.jpg',
    alt: 'Pramusaji kapal pesiar menyajikan hidangan fine dining kepada tamu di ruang makan',
    categoryLabel: 'F&B Service & Bar',
    filterKey: 'fb',
    icon: FoodBeverageIcon,
    focusSummary: 'Etika layanan ruang makan, pemesanan menu, dan komunikasi tamu F&B.',
  },
  3: {
    image: '/images/assessments/v4/test-03.jpg',
    alt: 'Tim kru perhotelan kapal pesiar melakukan briefing operasional bersama di koridor kapal',
    categoryLabel: 'Maritime Communication',
    filterKey: 'fb',
    icon: NavigationIcon,
    focusSummary: 'Koordinasi briefing shift, dialog operasional kru, dan komunikasi standar kapal.',
  },
  4: {
    image: '/images/assessments/v4/test-04.jpg',
    alt: 'Petugas housekeeping merapikan tempat tidur kabin penumpang dengan pemandangan laut',
    categoryLabel: 'Housekeeping',
    filterKey: 'housekeeping',
    icon: HousekeepingIcon,
    focusSummary: 'Terminologi tata graha kabin, penyiapan stateroom, dan standar kebersihan ruang.',
  },
  5: {
    image: '/images/assessments/v4/test-05.jpg',
    alt: 'Staf housekeeping kapal pesiar melipat dan menata handuk putih bersih di ruang laundry',
    categoryLabel: 'Housekeeping & Laundry',
    filterKey: 'housekeeping',
    icon: MaritimeSafetyIcon,
    focusSummary: 'Manajemen linen, operasional laundry kapal, serta kepatuhan prosedur keselamatan.',
  },
  6: {
    image: '/images/assessments/v4/test-06.jpg',
    alt: 'Dua koki profesional menyiapkan hidangan kuliner di dapur galley stainless steel kapal',
    categoryLabel: 'Culinary & Galley',
    filterKey: 'culinary',
    icon: CulinaryGalleyIcon,
    focusSummary: 'Kosakata dapur kapal, persiapan bahan makanan, dan koordinasi tim galley.',
  },
  7: {
    image: '/images/assessments/v4/test-07.jpg',
    alt: 'Bartender kapal pesiar meracik minuman di bar elegan menghadap jendela laut',
    categoryLabel: 'Beverage & Bar Service',
    filterKey: 'fb',
    icon: FoodBeverageIcon,
    focusSummary: 'Layanan bar, racikan minuman, kopi spesialti, dan dialog lounge kapal pesiar.',
  },
  8: {
    image: '/images/assessments/v4/test-08.jpg',
    alt: 'Petugas sanitasi galley membersihkan permukaan dapur stainless steel dengan standar higienitas',
    categoryLabel: 'Galley & Food Sanitation',
    filterKey: 'culinary',
    icon: CulinaryGalleyIcon,
    focusSummary: 'Protokol HACCP, sanitasi peralatan dapur, dan kepatuhan higienitas makanan.',
  },
  9: {
    image: '/images/assessments/v4/test-09.jpg',
    alt: 'Cabin steward menyerahkan handuk bersih dan melayani kebutuhan tamu di pintu kabin',
    categoryLabel: 'Guest Cabin Services',
    filterKey: 'housekeeping',
    icon: HospitalityIcon,
    focusSummary: 'Pelayanan kebutuhan kabin tamu, penanganan permintaan khusus, dan hospitality VIP.',
  },
  10: {
    image: '/images/assessments/v4/test-10.jpg',
    alt: 'Executive chef mengoordinasi tim dapur selama penyajian akhir hidangan di galley kapal',
    categoryLabel: 'Advanced Culinary & Master',
    filterKey: 'culinary',
    icon: ListeningIcon,
    focusSummary: 'Koordinasi tingkat lanjut tim kuliner, evaluasi komprehensif, dan kepemimpinan layanan.',
  },
};

export function getAssessmentMedia(testNumber: number): AssessmentVisualMeta {
  return ASSESSMENT_MEDIA[testNumber] || ASSESSMENT_MEDIA[1];
}

export function getArticleImage(category?: string, id?: string): { src: string; alt: string } {
  const cat = (category || '').toLowerCase();
  if (cat.includes('radio') || cat.includes('communication') || id === 'art-1') {
    return {
      src: '/images/assessments/v4/test-03.jpg',
      alt: 'Koordinasi komunikasi operasional tim kru kapal pesiar',
    };
  }
  if (cat.includes('vocab') || id === 'art-2') {
    return {
      src: '/images/assessments/v4/test-06.jpg',
      alt: 'Aktivitas kerja teknis kru di ruang operasional kapal',
    };
  }
  if (cat.includes('grammar') || cat.includes('navig') || id === 'art-3') {
    return {
      src: '/images/assessments/test-3-bridge.jpg',
      alt: 'Instrumen arah navigasi di anjungan kapal',
    };
  }
  return {
    src: '/images/maritime/story-safety-smcp.jpg',
    alt: 'Peralatan keselamatan jiwa dan sekoci darurat kapal pesiar',
  };
}
