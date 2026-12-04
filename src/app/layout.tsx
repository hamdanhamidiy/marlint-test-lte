import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { NotificationProvider } from '@/lib/context/NotificationContext';
import CustomCursor from '@/components/ui/CustomCursor';
import { ScrollProgressBar } from '@/components/ui/MotionPrimitives';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Marlins Test — LTE Cruise Maritime English Assessment',
  description:
    'Platform resmi evaluasi dan asesmen Bahasa Inggris Marlins Test untuk lembaga pelatihan perhotelan & kru kapal pesiar LTE Cruise (Hotel & Marine Training Center).',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${inter.variable} ${plusJakarta.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased min-h-screen bg-[#F6F8FB] text-[#0F172A] selection:bg-[#0284C7] selection:text-white">
        <AuthProvider>
          <NotificationProvider>
            <ScrollProgressBar />
            <CustomCursor />
            {children}
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
