import type { Metadata, Viewport } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { NotificationProvider } from '@/lib/context/NotificationContext';
import PointerFx from '@/components/motion/PointerFx';
import RouteCurtain from '@/components/motion/RouteCurtain';

/** Satu keluarga huruf untuk judul, isi, dan angka: Geist, sans formal yang netral. */
const sans = Geist({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://marlint-test-lte-eight.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Simulasi Marlins Test untuk kru hotel kapal pesiar | LTE Cruise Kampung Inggris',
    template: '%s | Marlins Test LTE Cruise',
  },
  description:
    'Latihan Marlins Test dari LTE Cruise Kampung Inggris Pare untuk housekeeping, galley, restoran, bar, dan front office kapal pesiar. 60 soal, level CEFR, sertifikat ber-QR. Paket 1 gratis.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Marlins Test LTE Cruise',
    title: 'Siap Marlins Test, siap naik kapal.',
    description:
      'Simulasi Marlins Test untuk departemen hotel kapal pesiar: 60 soal, level CEFR, dan sertifikat dengan QR. Paket 1 gratis.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Kapal pesiar di laut lepas, simulasi Marlins Test LTE Cruise' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#1554D1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={sans.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <NotificationProvider>
            {children}
            <PointerFx />
            <RouteCurtain />
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
