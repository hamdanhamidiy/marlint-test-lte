import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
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

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-display',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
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
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased min-h-screen bg-[#FAFAF8] text-[#0A0B0E] selection:bg-zinc-950 selection:text-white">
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
