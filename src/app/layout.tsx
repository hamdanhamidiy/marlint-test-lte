import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { NotificationProvider } from '@/lib/context/NotificationContext';
import RouteCurtain from '@/components/motion/RouteCurtain';
import PennantCursor from '@/components/motion/PennantCursor';

/** Archivo variabel: satu berkas untuk semua ketebalan (100-900) dan lebar (62-125%). */
const archivo = localFont({
  src: './fonts/archivo-latin.woff2',
  variable: '--font-archivo',
  weight: '100 900',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://marlint-test-lte-eight.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Simulasi Marlins Test untuk calon kru kapal | LTE Cruise',
    template: '%s | Marlins Test LTE Cruise',
  },
  description:
    'Latihan Marlins Test dari LTE Cruise: 60 soal, hasil langsung dipetakan ke level CEFR, dan sertifikat yang bisa dicek agensi lewat QR. Paket 1 gratis.',
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'Marlins Test LTE Cruise',
    title: 'Siap naik kapal? Uji dulu bahasa Inggris Anda.',
    description:
      'Simulasi Marlins Test: 60 soal, level CEFR, dan sertifikat dengan QR. Paket 1 gratis.',
    images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'Bendera isyarat maritim mengeja MARLINS' }],
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#BFE1F8',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={archivo.variable}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <NotificationProvider>
            {children}
            <RouteCurtain />
            <PennantCursor />
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
