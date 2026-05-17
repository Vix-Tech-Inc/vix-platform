import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import {
  Code2,
  ArrowRight,
  CheckCircle,
  Smartphone,
  Globe,
  Database,
  GitBranch,
  Layers,
  Zap,
  Shield,
} from 'lucide-react';
import Link from 'next/link';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Custom Software Development & Consulting | Nairobi, Kenya',
  description:
    'Enterprise-grade custom software development in Nairobi, Kenya. Web apps, mobile apps, APIs, DevOps, and MVP development for startups and enterprises across East Africa. Built with Next.js, React, Node.js, and more.',
  keywords: [
    'custom software development Kenya',
    'web application development Nairobi',
    'mobile app development East Africa',
    'API development Kenya',
    'MVP development startup Kenya',
    'enterprise software Kenya',
    'Next.js development Nairobi',
    'React development Kenya',
    'software consulting East Africa',
    'DevOps Kenya',
    'system architecture Kenya',
    'software company Nairobi',
  ],
  openGraph: {
    title: 'Custom Software Development & Consulting — Vix Technologies',
    description:
      'Enterprise-grade web apps, mobile apps, APIs, and distributed systems built for scale. Serving startups and enterprises across East Africa and globally.',
    url: `${SITE_URL}/solutions/software-development`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Vix Technologies Software Development' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Custom Software Development — Vix Technologies',
    description:
      'Web apps, mobile apps, APIs, and system architecture built to scale. Enterprise-grade software from Nairobi, Kenya.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/solutions/software-development`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const offerings = [
  {
    icon: Globe,
    title: 'Custom Web Applications',
    description:
      'Full-stack web applications built with modern frameworks like Next.js, React, and Node.js. Scalable, secure, and optimized for performance.',
    tags: ['Next.js', 'React', 'Node.js', 'TypeScript'],
  },
  {
    icon: Smartphone,
    title: 'Mobile App Development',
    description:
      'Cross-platform mobile applications for iOS and Android using React Native and Flutter. One codebase, native performance.',
    tags: ['React Native', 'Flutter', 'iOS', 'Android'],
  },
  {
    icon: Database,
    title: 'API Design & Integration',
    description:
      'RESTful and GraphQL APIs designed for reliability and developer experience. Third-party integrations and microservices architecture.',
    tags: ['REST', 'GraphQL', 'Microservices', 'WebSockets'],
  },
  {
    icon: Layers,
    title: 'System Architecture',
    description:
      'Cloud-native architecture design that scales from startup to enterprise. AWS, GCP, Azure infrastructure planning and implementation.',
    tags: ['AWS', 'GCP', 'Azure', 'Kubernetes'],
  },
  {
    icon: GitBranch,
    title: 'DevOps & CI/CD',
    description:
      'Automated deployment pipelines, infrastructure as code, and monitoring setup for reliable, fast software delivery.',
    tags: ['GitHub Actions', 'Docker', 'Terraform', 'CI/CD'],
  },
  {
    icon: Zap,
    title: 'MVP Development',
    description:
      'Launch your product idea fast. We help startups and innovators build focused MVPs that validate ideas and attract investment.',
    tags: ['Rapid Prototyping', 'Lean Build', 'Startup', 'Launch'],
  },
];

const devProcess = [
  { step: '01', title: 'Discovery', desc: 'Requirements gathering and technical scoping' },
  { step: '02', title: 'Architecture', desc: 'System design and technology selection' },
  { step: '03', title: 'Development', desc: 'Agile sprints with weekly demos' },
  { step: '04', title: 'Testing', desc: 'Automated and manual QA testing' },
  { step: '05', title: 'Deployment', desc: 'Production launch and monitoring' },
  { step: '06', title: 'Support', desc: 'Ongoing maintenance and evolution' },
];

const techStack = [
  { category: 'Frontend', items: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Framer Motion'] },
  { category: 'Backend', items: ['Node.js', 'Python', 'Django', 'FastAPI', 'PostgreSQL'] },
  { category: 'Mobile', items: ['React Native', 'Flutter', 'Expo', 'Swift', 'Kotlin'] },
  { category: 'Cloud', items: ['AWS', 'Google Cloud', 'Azure', 'Vercel', 'Docker'] },
];

const pricing = [
  {
    name: 'Starter',
    price: '$2,000',
    suffix: '— $5,000',
    description: 'Perfect for MVPs and small applications',
    features: [
      'Up to 10 screens/pages',
      'Basic authentication',
      'REST API integration',
      'Mobile responsive',
      '30 days post-launch support',
    ],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Growth',
    price: '$5,000',
    suffix: '— $20,000',
    description: 'For growing businesses needing robust systems',
    features: [
      'Custom web or mobile app',
      'Advanced authentication & roles',
      'Third-party integrations',
      'Admin dashboard',
      'CI/CD pipeline setup',
      '90 days post-launch support',
    ],
    cta: 'Most Popular',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: '$20,000',
    suffix: '+',
    description: 'Complex systems and long-term partnerships',
    features: [
      'Full system architecture',
      'Multi-platform development',
      'Microservices & APIs',
      'Cloud infrastructure setup',
      'Dedicated development team',
      '12 months support & SLA',
    ],
    cta: 'Contact Us',
    highlight: false,
  },
];

export default function SoftwareDevelopmentPage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 bg-gray-950 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,102,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,102,255,0.15) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl" />

        <Container className="relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
              <Code2 size={14} />
              Software Development & Consulting
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Software That{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
                Scales With You
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 leading-relaxed">
              We architect and build enterprise-grade software — from sleek
              web applications to complex distributed systems. Every line of
              code is written with scalability, security, and long-term
              maintainability in mind.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/25"
              >
                Start Your Project
                <ArrowRight size={18} />
              </Link>
              <Link
                href="#pricing"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-gray-700 text-gray-300 font-semibold hover:border-blue-500 hover:text-blue-400 transition-colors"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </Container>
      </section>

      {/* Offerings */}
      <section className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              What We Deliver
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              End-to-end software development services covering every layer
              of the modern technology stack.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {offerings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-300 group"
                >
                  <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
                    <Icon size={22} className="text-blue-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">
                    {item.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-md bg-blue-50 text-blue-600 text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Process */}
      <section className="py-24 bg-gray-50">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Development Process
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              A proven 6-step process that delivers quality software on time
              and on budget.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {devProcess.map((item, index) => (
              <div key={item.step} className="text-center relative">
                {index < devProcess.length - 1 && (
                  <div className="hidden lg:block absolute top-8 left-1/2 w-full h-px bg-blue-100" />
                )}
                <div className="w-16 h-16 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-3 relative z-10">
                  {item.step}
                </div>
                <h4 className="font-semibold text-gray-900 text-sm mb-1">
                  {item.title}
                </h4>
                <p className="text-gray-500 text-xs leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Tech Stack */}
      <section className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Our Technology Stack
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              We use battle-tested, modern technologies that are built for
              scale and developer productivity.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {techStack.map((stack) => (
              <div
                key={stack.category}
                className="p-6 rounded-2xl bg-white/5 border border-white/10"
              >
                <h4 className="text-white font-semibold mb-4">
                  {stack.category}
                </h4>
                <ul className="space-y-2">
                  {stack.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-gray-400 text-sm"
                    >
                      <CheckCircle size={13} className="text-blue-400 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Transparent Pricing
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              No hidden fees. Clear scope. Fair pricing for quality work.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricing.map((plan) => (
              <div
                key={plan.name}
                className={`p-8 rounded-2xl border ${
                  plan.highlight
                    ? 'border-blue-500 bg-blue-600 text-white shadow-xl shadow-blue-600/25'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <h3
                  className={`text-xl font-bold mb-1 ${
                    plan.highlight ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  {plan.name}
                </h3>
                <p
                  className={`text-sm mb-4 ${
                    plan.highlight ? 'text-blue-100' : 'text-gray-500'
                  }`}
                >
                  {plan.description}
                </p>
                <div className="mb-6">
                  <span
                    className={`text-3xl font-bold ${
                      plan.highlight ? 'text-white' : 'text-gray-900'
                    }`}
                  >
                    {plan.price}
                  </span>
                  <span
                    className={`text-sm ${
                      plan.highlight ? 'text-blue-100' : 'text-gray-500'
                    }`}
                  >
                    {plan.suffix}
                  </span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className={`flex items-center gap-2 text-sm ${
                        plan.highlight ? 'text-blue-100' : 'text-gray-600'
                      }`}
                    >
                      <CheckCircle
                        size={14}
                        className={
                          plan.highlight ? 'text-white' : 'text-blue-500'
                        }
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contact"
                  className={`w-full inline-flex items-center justify-center px-6 py-3 rounded-xl font-semibold transition-colors ${
                    plan.highlight
                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-950">
        <Container>
          <div className="text-center max-w-2xl mx-auto">
            <Shield size={40} className="text-blue-400 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Build Something Great?
            </h2>
            <p className="text-gray-400 mb-8">
              Tell us about your project and we&apos;ll get back to you within 24
              hours with a detailed proposal.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
            >
              Get a Free Consultation
              <ArrowRight size={18} />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}