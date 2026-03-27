'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Code2, BarChart3, Brain, CheckCircle } from 'lucide-react';
import { Container } from '@/components/layout/Container';

const services = [
  {
    id: 'software',
    icon: Code2,
    title: 'Software Development & Consulting',
    description:
      'We architect and build enterprise-grade web and mobile applications that scale with your business. From MVPs to complex system integrations, we deliver solutions that work.',
    color: '#0066FF',
    gradient: 'from-blue-600/20 to-blue-600/5',
    border: 'border-blue-500/20 hover:border-blue-500/50',
    iconBg: 'bg-blue-500/10',
    iconColor: 'text-blue-400',
    href: '/solutions/software-development',
    features: [
      'Custom Web Applications',
      'Mobile App Development',
      'API Design & Integration',
      'System Architecture',
      'Technical Consulting',
      'MVP Development',
    ],
    tag: 'Foundation',
  },
  {
    id: 'data',
    icon: BarChart3,
    title: 'Data Analytics & Big Data',
    description:
      'Transform raw data into strategic intelligence. We build data pipelines, warehouses, and real-time dashboards that give you the insights to make decisions with confidence.',
    color: '#00C896',
    gradient: 'from-emerald-600/20 to-emerald-600/5',
    border: 'border-emerald-500/20 hover:border-emerald-500/50',
    iconBg: 'bg-emerald-500/10',
    iconColor: 'text-emerald-400',
    href: '/solutions/data-intelligence',
    features: [
      'Data Warehouse Setup',
      'Real-time Dashboards',
      'ETL Pipeline Development',
      'Predictive Analytics',
      'Business Intelligence',
      'Data Strategy Consulting',
    ],
    tag: 'Intelligence',
  },
  {
    id: 'ai',
    icon: Brain,
    title: 'AI & Machine Learning',
    description:
      'Harness the power of artificial intelligence to automate, predict, and innovate. We build custom ML models, integrate LLMs, and deploy AI systems that drive real business outcomes.',
    color: '#9D4EDD',
    gradient: 'from-purple-600/20 to-purple-600/5',
    border: 'border-purple-500/20 hover:border-purple-500/50',
    iconBg: 'bg-purple-500/10',
    iconColor: 'text-purple-400',
    href: '/solutions/ai-ml-solutions',
    features: [
      'Custom ML Models',
      'LLM Integration & Fine-tuning',
      'Computer Vision Solutions',
      'Natural Language Processing',
      'AI Strategy & Advisory',
      'MLOps & Deployment',
    ],
    tag: 'Future',
  },
];

export function ServiceCards() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-950/5 to-transparent pointer-events-none" />

      <Container>
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4"
          >
            <span className="w-2 h-2 rounded-full bg-primary" />
            What We Build
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            Three Pillars of{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
              Digital Excellence
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-500 max-w-2xl mx-auto"
          >
            From building robust software foundations to unlocking data
            intelligence and deploying AI — we cover the full spectrum of
            modern technology solutions.
          </motion.p>
        </div>

        {/* Service Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative group rounded-2xl border ${service.border} bg-gradient-to-b ${service.gradient} p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-1`}
              >
                {/* Tag */}
                <div className="absolute top-6 right-6">
                  <span
                    className="text-xs font-semibold px-3 py-1 rounded-full"
                    style={{
                      backgroundColor: `${service.color}15`,
                      color: service.color,
                    }}
                  >
                    {service.tag}
                  </span>
                </div>

                {/* Icon */}
                <div
                  className={`w-14 h-14 rounded-xl ${service.iconBg} flex items-center justify-center mb-6`}
                >
                  <Icon size={26} className={service.iconColor} />
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-gray-900 mb-3 pr-16">
                  {service.title}
                </h3>

                {/* Description */}
                <p className="text-gray-500 text-sm leading-relaxed mb-6">
                  {service.description}
                </p>

                {/* Features */}
                <ul className="space-y-2 mb-8">
                  {service.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-sm text-gray-600"
                    >
                      <CheckCircle
                        size={14}
                        style={{ color: service.color }}
                        className="flex-shrink-0"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Link
                  href={service.href}
                  className="inline-flex items-center gap-2 text-sm font-semibold transition-all duration-200 group-hover:gap-3"
                  style={{ color: service.color }}
                >
                  Learn More
                  <ArrowRight size={15} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}