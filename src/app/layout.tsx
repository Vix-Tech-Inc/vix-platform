import type { Metadata } from 'next';
import { headers } from 'next/headers';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { LocationDetector } from '@/components/location/LocationDetector';
import { Footer } from '@/components/layout/Footer';
import { VoiceWidget } from '@/components/voice/VoiceWidget';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { SITE_CONFIG } from '@/lib/constants/config';
import { PageTracker } from '@/components/analytics/PageTracker';

export const metadata: Metadata = {
  title: {
    default: SITE_CONFIG.name,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    'software development',
    'data analytics',
    'AI solutions',
    'machine learning',
    'Kenya',
    'East Africa',
    'Vix Technologies',
  ],
  authors: [{ name: SITE_CONFIG.name }],
  creator: SITE_CONFIG.name,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_CONFIG.url,
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_CONFIG.name,
    description: SITE_CONFIG.description,
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isAdminPage = pathname.startsWith('/admin');

  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <LocationDetector />
        <PageTracker />
        {!isAdminPage && <Header />}
        <main>{children}</main>
        {!isAdminPage && <Footer />}
        {!isAdminPage && <VoiceWidget />}
        {!isAdminPage && <ChatWidget />}
      </body>
    </html>
  );
}