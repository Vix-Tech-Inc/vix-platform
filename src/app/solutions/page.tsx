import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import { Code2, BarChart3, Brain, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Solutions — Software, Data & AI Services',
  description:
    'Explore Vix Technologies three specialized service offerings: custom software development, data analytics & big data, and AI & machine learning solutions for businesses across East Africa.',
  keywords: [
    'technology solutions Kenya',
    'software development services Nairobi',
    'data analytics services East Africa',
    'AI machine learning solutions Africa',
    'tech services Kenya',
    'digital transformation East Africa',
    'Vix Technologies solutions',
  ],
  openGraph: {
    title: 'Our Solutions — Vix Technologies',
    description:
      'Three specialized service offerings covering the full spectrum of modern technology transformation — software, data, and AI.',
    url: `${SITE_URL}/solutions`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Vix Technologies Solutions' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Our Solutions — Vix Technologies',
    description:
      'Software development, data analytics, and AI/ML solutions for businesses across East Africa and globally.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/solutions`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const solutions = [
  {
    icon: Code2,
    title: 'Software Development & Consulting',
    description:
      'Enterprise-grade web and mobile applications, APIs, and system integrations built to scale.',
    href: '/solutions/software-development',
    color: '#0066FF',
    bg: 'from-blue-600/20 to-blue-600/5',
    border: 'border-blue-500/20 hover:border-blue-500/50',
    iconBg: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
  },
  {
    icon: BarChart3,
    title: 'Data Analytics & Big Data',
    description:
      'Data pipelines, warehouses, and dashboards that transform raw data into strategic business intelligence.',
    href: '/solutions/data-intelligence',
    color: '#00C896',
    bg: 'from-emerald-600/20 to-emerald-600/5',
    border: 'border-emerald-500/20 hover:border-emerald-500/50',
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
  },
  {
    icon: Brain,
    title: 'AI & Machine Learning',
    description:
      'Custom ML models, LLM integrations, computer vision, and intelligent automation at enterprise scale.',
    href: '/solutions/ai-ml-solutions',
    color: '#9D4EDD',
    bg: 'from-purple-600/20 to-purple-600/5',
    border: 'border-purple-500/20 hover:border-purple-500/50',
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-400',
  },
];

export default function SolutionsPage() {
  return (
    <div className="pt-20">
      <section className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h1 className="text-5xl font-bold text-white mb-4">
              Our{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
                Solutions
              </span>
            </h1>
            <p className="text-gray-400 text-xl max-w-2xl mx-auto">
              Three specialized service offerings covering the full spectrum
              of modern technology transformation.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {solutions.map((solution) => {
              const Icon = solution.icon;
              return (
                <Link
                  key={solution.title}
                  href={solution.href}
                  className={`group p-8 rounded-2xl border ${solution.border} bg-gradient-to-b ${solution.bg} hover:-translate-y-1 transition-all duration-300`}
                >
                  <div
                    className={`w-14 h-14 rounded-xl ${solution.iconBg} flex items-center justify-center mb-6`}
                  >
                    <Icon size={26} className={solution.iconColor} />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-3">
                    {solution.title}
                  </h2>
                  <p className="text-gray-400 text-sm leading-relaxed mb-6">
                    {solution.description}
                  </p>
                  <div
                    className="inline-flex items-center gap-2 text-sm font-semibold group-hover:gap-3 transition-all"
                    style={{ color: solution.color }}
                  >
                    Learn More
                    <ArrowRight size={15} />
                  </div>
                </Link>
              );
            })}
          </div>
        </Container>
      </section>
    </div>
  );
}