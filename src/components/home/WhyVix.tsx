'use client';

import { motion } from 'framer-motion';
import {
  Rocket,
  Shield,
  Users,
  Lightbulb,
  Clock,
  Globe,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';

const reasons = [
  {
    icon: Rocket,
    title: 'Fast Time to Market',
    description:
      'We move fast without breaking things. Agile delivery means your product reaches market in weeks, not months.',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    icon: Shield,
    title: 'Enterprise-Grade Quality',
    description:
      'Every line of code is reviewed, tested, and built to scale. Security and reliability are never afterthoughts.',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    icon: Lightbulb,
    title: 'AI-First Thinking',
    description:
      'We integrate AI capabilities into everything we build — giving your solutions a competitive edge from day one.',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
  {
    icon: Users,
    title: 'Dedicated Partnership',
    description:
      'We work as an extension of your team. Transparent communication, regular updates, and genuine investment in your success.',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
  },
  {
    icon: Globe,
    title: 'Local Expertise, Global Standards',
    description:
      'Deep understanding of the East African market combined with world-class technology standards and best practices.',
    color: 'text-cyan-500',
    bg: 'bg-cyan-500/10',
  },
  {
    icon: Clock,
    title: 'Long-term Support',
    description:
      'We don\'t disappear after delivery. Ongoing maintenance, monitoring, and evolution of your product is part of our commitment.',
    color: 'text-rose-500',
    bg: 'bg-rose-500/10',
  },
];

export function WhyVix() {
  return (
    <section className="py-24 bg-gray-950 relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 50%, rgba(0,102,255,0.08) 0%, transparent 50%), radial-gradient(circle at 75% 50%, rgba(157,78,221,0.08) 0%, transparent 50%)',
        }}
      />

      <Container className="relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm font-medium mb-4"
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            Why Vix Technologies
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4"
          >
            Built Different.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              Delivered Better.
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            We combine technical excellence with genuine partnership to deliver
            solutions that don`&apos;`t just work today — they grow with your business
            tomorrow.
          </motion.p>
        </div>

        {/* Reasons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                className="group p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 hover:border-white/20 transition-all duration-300"
              >
                <div
                  className={`w-12 h-12 rounded-xl ${reason.bg} flex items-center justify-center mb-4`}
                >
                  <Icon size={22} className={reason.color} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">
                  {reason.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {reason.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center mt-16 p-8 rounded-2xl bg-gradient-to-r from-primary/10 to-purple-600/10 border border-primary/20"
        >
          <p className="text-white font-semibold text-xl mb-2">
            Ready to build something extraordinary?
          </p>
          <p className="text-gray-400 mb-6">
            Join the growing list of businesses transforming with VIX
            Technologies.
          </p>
          <a
            href="/contact"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-600 transition-colors"
          >
            Start the Conversation
          </a>
        </motion.div>
      </Container>
    </section>
  );
}