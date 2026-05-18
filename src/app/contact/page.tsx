import type { Metadata } from 'next';
import { ContactForm } from './ContactForm';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Contact Us | Get a Free Consultation — Vix Technologies',
  description:
    'Get in touch with Vix Technologies in Nairobi, Kenya. Tell us about your software, data, or AI project and receive a response within 24 hours. Free consultations for startups, SMEs, and enterprises across East Africa.',
  keywords: [
    'contact Vix Technologies',
    'software development quote Kenya',
    'hire tech company Nairobi',
    'free consultation software Kenya',
    'AI project inquiry East Africa',
    'data analytics quote Kenya',
    'tech company contact Nairobi',
    'software project Kenya',
    'get in touch Vix Technologies',
  ],
  openGraph: {
    title: 'Contact Vix Technologies — Free Consultation',
    description:
      'Tell us about your project. We work with startups, SMEs, and enterprises across East Africa and globally. Response within 24 hours.',
    url: `${SITE_URL}/contact`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Contact Vix Technologies' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact Vix Technologies',
    description:
      'Start a conversation about your software, data, or AI project. Free consultations, 24-hour response.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

export default function ContactPage() {
  return <ContactForm />;
}