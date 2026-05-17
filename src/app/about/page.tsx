import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import {
  Target,
  Eye,
  Heart,
  ArrowRight,
  MapPin,
  Users,
  Lightbulb,
  Globe,
} from 'lucide-react';
import Link from 'next/link';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'About Vix Technologies | Tech Company Nairobi, Kenya',
  description:
    'Vix Technologies is a next-generation technology company founded in Nairobi, Kenya. Learn about our mission to accelerate digital transformation across Africa, our values, our three subsidiaries, and our roadmap to 2028.',
  keywords: [
    'Vix Technologies about',
    'tech company Nairobi Kenya',
    'technology startup East Africa',
    'software company Kenya',
    'African tech company',
    'digital transformation Africa',
    'Vix Technologies mission',
    'technology consulting Kenya',
    'AI company Nairobi',
    'data company East Africa',
  ],
  openGraph: {
    title: 'About Vix Technologies — Building Africa\'s Digital Future',
    description:
      'Founded in Nairobi, Kenya. Our mission is to accelerate digital transformation for businesses across Africa — through world-class software, data, and AI solutions.',
    url: `${SITE_URL}/about`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'About Vix Technologies' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About Vix Technologies — Nairobi, Kenya',
    description:
      'A next-generation technology company building digital infrastructure for East Africa and beyond. Learn our story, mission, and vision.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const values = [
  {
    icon: Lightbulb,
    title: 'Innovation First',
    description:
      'We constantly push the boundaries of what technology can do. Curiosity and innovation are at the core of everything we build.',
    color: 'text-yellow-500',
    bg: 'bg-yellow-500/10',
  },
  {
    icon: Heart,
    title: 'Client Success',
    description:
      'Our success is measured entirely by yours. We invest in your outcomes as if they were our own — because they are.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
  },
  {
    icon: Users,
    title: 'People & Culture',
    description:
      'Great technology is built by great people. We invest deeply in our team\'s growth, wellbeing, and creative freedom.',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Globe,
    title: 'Africa & Beyond',
    description:
      'We are proudly African. Our mission is to demonstrate that world-class technology can be built right here in East Africa.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
];

const milestones = [
  {
    year: '2023',
    title: 'Vix Technologies Founded',
    description: 'Incorporated in Nairobi, Kenya with a vision to build a world-class technology company from East Africa.',
  },
  {
    year: '2024',
    title: 'AI Platform Launch',
    description: 'Launched our AI-powered client platform — the most advanced technology services portal in East Africa.',
  },
  {
    year: '2026',
    title: 'First Enterprise Clients',
    description: 'Secured first enterprise partnerships across finance, healthcare, and retail sectors.',
  },
  {
    year: '2027',
    title: 'Vix Data Intelligence',
    description: 'Launched dedicated data analytics subsidiary serving businesses across the continent.',
  },
  {
    year: '2028',
    title: 'Vix AI Labs',
    description: 'Opened AI research and development lab focused on African-context AI solutions.',
  },
];

const subsidiaries = [
  {
    name: 'Vix Software Solutions',
    description: 'Custom software development and consulting for businesses of all sizes.',
    color: '#0066FF',
    status: 'Active',
  },
  {
    name: 'Vix Data Intelligence',
    description: 'Data analytics, business intelligence, and big data infrastructure.',
    color: '#00C896',
    status: 'Launching 2027',
  },
  {
    name: 'Vix AI Labs',
    description: 'AI research, machine learning solutions, and intelligent automation.',
    color: '#9D4EDD',
    status: 'Launching 2028',
  },
];

export default function AboutPage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 bg-gray-950 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 50%, rgba(0,102,255,0.15) 0%, transparent 50%), radial-gradient(circle at 70% 50%, rgba(157,78,221,0.10) 0%, transparent 50%)',
          }}
        />
        <Container className="relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm font-medium mb-6">
              <MapPin size={14} className="text-primary" />
              Nairobi, Kenya · Est. 2026
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              We Are{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
                Vix Technologies
              </span>
            </h1>
            <p className="text-xl text-gray-400 leading-relaxed">
              A next-generation technology company building the digital
              infrastructure of tomorrow. We combine deep technical
              expertise with a genuine passion for solving real problems —
              for businesses in East Africa and around the world.
            </p>
          </div>
        </Container>
      </section>

      {/* Mission & Vision */}
      <section className="py-24 bg-white">
        <Container>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="p-8 rounded-2xl bg-gradient-to-b from-primary/5 to-transparent border border-primary/10">
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                <Target size={26} className="text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Our Mission
              </h2>
              <p className="text-gray-600 leading-relaxed text-lg">
                To accelerate digital transformation for businesses across
                Africa and beyond — by delivering world-class software,
                data, and AI solutions that create measurable, lasting
                impact.
              </p>
            </div>
            <div className="p-8 rounded-2xl bg-gradient-to-b from-purple-500/5 to-transparent border border-purple-500/10">
              <div className="w-14 h-14 rounded-xl bg-purple-500/10 flex items-center justify-center mb-6">
                <Eye size={26} className="text-purple-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Our Vision
              </h2>
              <p className="text-gray-600 leading-relaxed text-lg">
                To be the most trusted technology partner in Africa — a
                company that proves the continent can produce technology
                that competes and wins on the global stage.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              What We Stand For
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Our values aren&apos;t words on a wall — they&apos;re the principles
              that guide every decision we make.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div
                  key={value.title}
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors"
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${value.bg} flex items-center justify-center mb-4`}
                  >
                    <Icon size={22} className={value.color} />
                  </div>
                  <h3 className="text-white font-semibold text-lg mb-2">
                    {value.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Subsidiaries */}
      <section className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Three Companies
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              Vix Technologies is a holding company with three specialized
              subsidiaries — each focused on a different dimension of
              digital transformation.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {subsidiaries.map((sub) => (
              <div
                key={sub.name}
                className="p-8 rounded-2xl border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: sub.color }}
                  />
                  <span
                    className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: `${sub.color}15`,
                      color: sub.color,
                    }}
                  >
                    {sub.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {sub.name}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {sub.description}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Timeline */}
      <section className="py-24 bg-gray-50">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Journey
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              From founding to the future — the Vix Technologies roadmap.
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            {milestones.map((milestone, index) => (
              <div key={index} className="flex gap-6 mb-8">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {milestone.year}
                  </div>
                  {index < milestones.length - 1 && (
                    <div className="w-px flex-1 bg-gray-200 mt-2" />
                  )}
                </div>
                <div className="pb-8">
                  <h3 className="text-lg font-bold text-gray-900 mb-1">
                    {milestone.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed">
                    {milestone.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-950">
        <Container>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">
              Let&apos;s Build the Future Together
            </h2>
            <p className="text-gray-400 mb-8">
              Whether you&apos;re a startup, SME, or enterprise — we&apos;d love to
              hear about your vision and explore how we can help.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary-600 transition-colors"
            >
              Get in Touch
              <ArrowRight size={18} />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}