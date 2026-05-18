import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { Geist, Geist_Mono } from 'next/font/google';
// import dynamic from 'next/dynamic';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { LocationDetector } from '@/components/location/LocationDetector';
import { Footer } from '@/components/layout/Footer';
import { SITE_CONFIG } from '@/lib/constants/config';
import { PageTracker } from '@/components/analytics/PageTracker';
import { Widgets } from '@/components/layout/Widgets';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

// ── Lazy-loaded widgets (excluded from initial bundle) ─────────────────
// const VoiceWidget = dynamic(
//   () => import('@/components/voice/VoiceWidget').then((m) => ({ default: m.VoiceWidget })),
//   { ssr: false }
// );

// const ChatWidget = dynamic(
//   () => import('@/components/chat/ChatWidget').then((m) => ({ default: m.ChatWidget })),
//   { ssr: false }
// );

// ── Fonts ──────────────────────────────────────────────────────────────
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
  display: 'swap',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
  display: 'swap',
});

// ── Viewport ───────────────────────────────────────────────────────────
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0066FF',
};

// ── Metadata ───────────────────────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Vix Technologies — Software, Data & AI Solutions | Nairobi, Kenya',
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    'software development Kenya',
    'data analytics East Africa',
    'AI solutions Africa',
    'machine learning Kenya',
    'Vix Technologies',
    'tech company Nairobi',
    'custom software development',
    'big data analytics',
    'artificial intelligence Africa',
    'software consulting Kenya',
    'mobile app development Kenya',
    'web development Nairobi',
  ],
  authors: [{ name: SITE_CONFIG.name, url: SITE_URL }],
  creator: SITE_CONFIG.name,
  publisher: 'Vix Technologies Incorporation',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['sw_KE', 'fr_FR', 'de_DE', 'ar_AE'],
    url: SITE_URL,
    siteName: SITE_CONFIG.name,
    title: 'Vix Technologies — Software, Data & AI Solutions',
    description: SITE_CONFIG.description,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: "Vix Technologies — Building Tomorrow's Digital Ecosystem",
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vix Technologies — Software, Data & AI Solutions',
    description: SITE_CONFIG.description,
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: SITE_URL,
    languages: {
      'en-US': `${SITE_URL}/en`,
      'sw-KE': `${SITE_URL}/sw`,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/icon-16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon-32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  manifest: '/site.webmanifest',
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION || '',
  },
  category: 'technology',
};

// ── JSON-LD structured data ────────────────────────────────────────────
const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Vix Technologies',
  alternateName: 'Vix Technologies Incorporation',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: SITE_CONFIG.description,
  foundingLocation: {
    '@type': 'Place',
    name: 'Nairobi, Kenya',
  },
  areaServed: ['Kenya', 'East Africa', 'Africa', 'Global'],
  sameAs: [
    'https://twitter.com/vixtech',
    'https://linkedin.com/company/vixtech',
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    availableLanguage: ['English', 'Swahili'],
  },
};

// ── Root layout ────────────────────────────────────────────────────────
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isAdminPage = pathname.startsWith('/admin');

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://api.elevenlabs.io" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
      </head>
      <body className="antialiased min-h-screen flex flex-col bg-white text-gray-900">
        <LocationDetector />
        <PageTracker />
        {!isAdminPage && <Header />}
        <main className="flex-1">{children}</main>
        {!isAdminPage && <Footer />}
        {/* {!isAdminPage && <VoiceWidget />}
        {!isAdminPage && <ChatWidget />} 
         // replace with: */}
        {!isAdminPage && <Widgets />}
      </body>
    </html>
  );
}