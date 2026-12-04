import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { NotificationProvider } from '@/lib/context/NotificationContext';
import CustomCursor from '@/components/ui/CustomCursor';
import { ScrollProgressBar } from '@/components/ui/MotionPrimitives';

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
      className={`${GeistSans.variable} ${GeistMono.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased min-h-screen bg-[#F6F7F9] text-[#171C29] selection:bg-[#2949B8] selection:text-white">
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
