'use client';

import { motion } from 'framer-motion';
import {
  MessageSquare,
  Search,
  Layers,
  Code2,
  Rocket,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';

const steps = [
  {
    number: '01',
    icon: MessageSquare,
    title: 'Discovery & Alignment',
    description:
      'We start by deeply understanding your business, challenges, goals, and users. No assumptions — just deep listening and precise problem definition.',
    color: '#0066FF',
    details: [
      'Requirements gathering sessions',
      'Stakeholder interviews',
      'Technical feasibility assessment',
      'Goal definition and KPI setting',
    ],
  },
  {
    number: '02',
    icon: Search,
    title: 'Research & Strategy',
    description:
      'We analyze your market, map the competitive landscape, and design a technology strategy that positions you for long-term success.',
    color: '#00C896',
    details: [
      'Market & competitor analysis',
      'Technology stack selection',
      'Architecture planning',
      'Risk identification',
    ],
  },
  {
    number: '03',
    icon: Layers,
    title: 'Design & Architecture',
    description:
      'Before writing a single line of code, we design the system architecture, user flows, and data models that will power your solution.',
    color: '#9D4EDD',
    details: [
      'System architecture design',
      'UI/UX wireframing',
      'Database schema design',
      'API contract definition',
    ],
  },
  {
    number: '04',
    icon: Code2,
    title: 'Agile Development',
    description:
      'We build in 2-week sprints with continuous delivery, regular demos, and transparent progress tracking — so you\'re never in the dark.',
    color: '#F59E0B',
    details: [
      '2-week sprint cycles',
      'Daily progress updates',
      'Weekly demo sessions',
      'Continuous integration',
    ],
  },
  {
    number: '05',
    icon: Rocket,
    title: 'Launch & Scale',
    description:
      'We deploy with zero drama, monitor performance, and provide ongoing support as your product grows and evolves.',
    color: '#EF4444',
    details: [
      'Production deployment',
      'Performance monitoring',
      'User training & documentation',
      'Ongoing maintenance & support',
    ],
  },
];

export function HowWeWork() {
  return (
    <section className="py-24 bg-white relative overflow-hidden">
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
            Our Process
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            How We Turn Ideas Into{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
              Reality
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-500 max-w-2xl mx-auto"
          >
            A proven 5-step process that delivers results on time, on budget,
            and beyond expectations.
          </motion.p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical line connector */}
          <div className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-primary/50 via-purple-500/30 to-transparent hidden md:block" />

          <div className="space-y-12">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isEven = index % 2 === 0;

              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, x: isEven ? -30 : 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`relative flex flex-col md:flex-row items-start md:items-center gap-8 ${
                    isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                  }`}
                >
                  {/* Content Card */}
                  <div className="flex-1 md:w-5/12">
                    <div className="p-6 rounded-2xl border border-gray-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${step.color}15` }}
                        >
                          <Icon
                            size={20}
                            style={{ color: step.color }}
                          />
                        </div>
                        <span
                          className="text-sm font-bold"
                          style={{ color: step.color }}
                        >
                          Step {step.number}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {step.title}
                      </h3>
                      <p className="text-gray-500 text-sm leading-relaxed mb-4">
                        {step.description}
                      </p>
                      <ul className="space-y-1.5">
                        {step.details.map((detail) => (
                          <li
                            key={detail}
                            className="flex items-center gap-2 text-xs text-gray-500"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: step.color }}
                            />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Center Node */}
                  <div className="hidden md:flex w-2/12 justify-center">
                    <div
                      className="w-14 h-14 rounded-full border-4 border-white shadow-lg flex items-center justify-center text-white font-bold text-sm z-10"
                      style={{ backgroundColor: step.color }}
                    >
                      {step.number}
                    </div>
                  </div>

                  {/* Empty space for alternating layout */}
                  <div className="hidden md:block flex-1 md:w-5/12" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}