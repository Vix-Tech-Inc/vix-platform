import type { Metadata } from 'next';
import { Container } from '@/components/layout/Container';
import {
  BarChart3,
  ArrowRight,
  CheckCircle,
  Database,
  TrendingUp,
  PieChart,
  GitMerge,
  Eye,
  Cpu,
} from 'lucide-react';
import Link from 'next/link';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://vixtech.co.ke';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Data Analytics & Big Data Solutions | East Africa',
  description:
    'Transform raw data into strategic intelligence. Vix Technologies builds data warehouses, ETL pipelines, BI dashboards, and predictive analytics systems for businesses across East Africa. BigQuery, Snowflake, Power BI, and more.',
  keywords: [
    'data analytics Kenya',
    'big data solutions East Africa',
    'data warehouse Kenya',
    'business intelligence Nairobi',
    'ETL pipeline development Africa',
    'predictive analytics Kenya',
    'Power BI Tableau Kenya',
    'BigQuery Snowflake East Africa',
    'data engineering Kenya',
    'real-time analytics Africa',
    'data strategy consulting Kenya',
    'BI dashboard Nairobi',
  ],
  openGraph: {
    title: 'Data Analytics & Big Data Solutions — Vix Technologies',
    description:
      'Data warehouses, ETL pipelines, BI dashboards, and predictive analytics that turn raw data into your competitive edge.',
    url: `${SITE_URL}/solutions/data-intelligence`,
    siteName: 'Vix Technologies',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Vix Technologies Data Intelligence' }],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Data Analytics & Big Data — Vix Technologies',
    description:
      'Data pipelines, warehouses, and dashboards that transform raw data into strategic business intelligence across East Africa.',
    images: ['/og-image.png'],
    creator: '@vixtech',
  },
  alternates: {
    canonical: `${SITE_URL}/solutions/data-intelligence`,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
};

const offerings = [
  {
    icon: Database,
    title: 'Data Warehouse Setup',
    description:
      'Centralize data from all your systems into a single source of truth. We build and optimize data warehouses on BigQuery, Redshift, and Snowflake.',
    tags: ['BigQuery', 'Redshift', 'Snowflake', 'dbt'],
  },
  {
    icon: GitMerge,
    title: 'ETL Pipeline Development',
    description:
      'Automated data pipelines that extract, transform, and load data from any source — APIs, databases, spreadsheets, or IoT devices.',
    tags: ['Apache Airflow', 'Fivetran', 'Python', 'SQL'],
  },
  {
    icon: PieChart,
    title: 'BI Dashboards',
    description:
      'Real-time business intelligence dashboards that turn complex data into clear, actionable insights for every level of your organization.',
    tags: ['Power BI', 'Tableau', 'Metabase', 'Looker'],
  },
  {
    icon: TrendingUp,
    title: 'Predictive Analytics',
    description:
      'Use historical data to forecast future trends, customer behavior, demand patterns, and business outcomes with statistical precision.',
    tags: ['Time Series', 'Regression', 'Python', 'R'],
  },
  {
    icon: Eye,
    title: 'Data Strategy Consulting',
    description:
      'Not sure where to start? We audit your current data infrastructure, identify gaps, and create a roadmap for becoming a data-driven organization.',
    tags: ['Data Audit', 'Roadmap', 'Strategy', 'Governance'],
  },
  {
    icon: Cpu,
    title: 'Real-time Analytics',
    description:
      'Stream processing pipelines for real-time data analysis. Monitor KPIs, detect anomalies, and react to events as they happen.',
    tags: ['Apache Kafka', 'Spark Streaming', 'Flink', 'Redis'],
  },
];

const useCases = [
  {
    industry: 'Finance',
    title: 'Fraud Detection Dashboard',
    description: 'Real-time transaction monitoring that flags suspicious activity with 94% accuracy.',
    metric: '94% accuracy',
    color: '#0066FF',
  },
  {
    industry: 'Retail',
    title: 'Sales Intelligence Platform',
    description: 'Unified dashboard combining POS, inventory, and customer data for instant insights.',
    metric: '3x faster decisions',
    color: '#00C896',
  },
  {
    industry: 'Agriculture',
    title: 'Crop Yield Prediction',
    description: 'ML-powered yield forecasting using weather, soil, and satellite data.',
    metric: '85% forecast accuracy',
    color: '#F59E0B',
  },
  {
    industry: 'Healthcare',
    title: 'Patient Flow Analytics',
    description: 'Hospital resource optimization through patient admission and discharge pattern analysis.',
    metric: '40% reduced wait times',
    color: '#EF4444',
  },
];

const techStack = [
  { category: 'Data Warehouses', items: ['BigQuery', 'Snowflake', 'Redshift', 'DuckDB'] },
  { category: 'Pipeline Tools', items: ['Apache Airflow', 'dbt', 'Fivetran', 'Kafka'] },
  { category: 'Visualization', items: ['Power BI', 'Tableau', 'Metabase', 'Grafana'] },
  { category: 'Languages', items: ['Python', 'SQL', 'R', 'Spark'] },
];

export default function DataIntelligencePage() {
  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 bg-gray-950 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(rgba(0,200,150,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,200,150,0.15) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
        <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl" />

        <Container className="relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
              <BarChart3 size={14} />
              Data Analytics & Big Data
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Your Data Is{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                Your Competitive Edge
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 leading-relaxed">
              Most businesses are sitting on a goldmine of untapped data. We
              build the infrastructure, pipelines, and dashboards that turn
              raw data into strategic intelligence — giving you the clarity
              to act fast and decisively.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-600/25"
              >
                Get a Data Audit
                <ArrowRight size={18} />
              </Link>
              <Link
                href="#use-cases"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-gray-700 text-gray-300 font-semibold hover:border-emerald-500 hover:text-emerald-400 transition-colors"
              >
                See Use Cases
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
              Data Services We Offer
            </h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">
              From raw data collection to predictive insights — we cover the
              full data value chain.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {offerings.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
                    <Icon size={22} className="text-emerald-500" />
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
                        className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 text-xs font-medium"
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

      {/* Use Cases */}
      <section id="use-cases" className="py-24 bg-gray-950">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4">
              Real-World Impact
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Data solutions we&apos;ve designed for businesses across East Africa
              and beyond.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {useCases.map((useCase) => (
              <div
                key={useCase.title}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors"
              >
                <span
                  className="text-xs font-semibold px-3 py-1 rounded-full mb-4 inline-block"
                  style={{
                    backgroundColor: `${useCase.color}20`,
                    color: useCase.color,
                  }}
                >
                  {useCase.industry}
                </span>
                <h3 className="text-white font-bold text-lg mb-2">
                  {useCase.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-4">
                  {useCase.description}
                </p>
                <div
                  className="text-2xl font-bold"
                  style={{ color: useCase.color }}
                >
                  {useCase.metric}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Tech Stack */}
      <section className="py-24 bg-white">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Tools & Technologies
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {techStack.map((stack) => (
              <div
                key={stack.category}
                className="p-6 rounded-2xl border border-gray-100 bg-gray-50"
              >
                <h4 className="text-gray-900 font-semibold mb-4">
                  {stack.category}
                </h4>
                <ul className="space-y-2">
                  {stack.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-gray-600 text-sm"
                    >
                      <CheckCircle size={13} className="text-emerald-500 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 bg-emerald-600">
        <Container>
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">
              Ready to Become Data-Driven?
            </h2>
            <p className="text-emerald-100 mb-8">
              Start with a free data audit. We&apos;ll assess your current setup
              and show you exactly where the opportunities are.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-emerald-600 font-semibold hover:bg-emerald-50 transition-colors"
            >
              Request Free Data Audit
              <ArrowRight size={18} />
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}