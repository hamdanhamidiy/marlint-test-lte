import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { NotificationProvider } from '@/lib/context/NotificationContext';

/** Teks isi: Plus Jakarta Sans (dirancang di Jakarta), jelas di layar kecil. */
const sans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });

/** Judul: Cormorant Garamond, serif bernuansa perhotelan kelas atas. */
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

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
    title: 'Siap bekerja di hotel terapung? Uji dulu bahasa Inggris Anda.',
    description:
      'Simulasi Marlins Test untuk departemen hotel kapal pesiar: 60 soal, level CEFR, dan sertifikat dengan QR. Paket 1 gratis.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Marlins Test LTE Cruise: penampang kapal pesiar dengan departemen hotel' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#13183F',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${display.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
