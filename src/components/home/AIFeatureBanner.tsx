'use client';

import { motion } from 'framer-motion';
import { MessageCircle, Mic, FileText, Globe, Brain, Zap } from 'lucide-react';
import { Container } from '@/components/layout/Container';

const features = [
  { icon: MessageCircle, title: 'AI Chat', description: 'Intelligent conversations powered by advanced language models', color: '#0066FF', status: 'Live' },
  { icon: Mic, title: 'Voice Interface', description: 'Two AI voices — Sarah welcomes you, Adam handles the technical deep dives', color: '#9D4EDD', status: 'Live' },
  { icon: FileText, title: 'File Analysis', description: 'Upload documents and get instant AI-powered analysis', color: '#00C896', status: 'Coming Soon' },
  { icon: Globe, title: 'Location Aware', description: 'Personalized experience based on your location and currency', color: '#F59E0B', status: 'Coming Soon' },
  { icon: Brain, title: 'Multi-Agent AI', description: 'Specialized AI agents collaborating for complex requests', color: '#EF4444', status: 'Coming Soon' },
  { icon: Zap, title: 'Instant Quotes', description: 'AI-generated project proposals and cost estimates in minutes', color: '#06B6D4', status: 'Coming Soon' },
];

export function AIFeatureBanner() {
  return (
    <section className="py-24 bg-gray-950 relative overflow-hidden">
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(0,102,255,0.15) 0%, transparent 40%), radial-gradient(circle at 80% 50%, rgba(157,78,221,0.10) 0%, transparent 40%)',
      }} />

      <Container className="relative z-10">
        <div className="text-center mb-16">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-4">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            AI-Powered Platform
          </motion.div>

          <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-white mb-4">
            The Most Advanced{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              Tech Services Platform
            </span>{' '}
            in East Africa
          </motion.h2>

          <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            className="text-gray-400 text-lg max-w-2xl mx-auto">
            Our platform isn&apos;t just a website — it&apos;s an intelligent system that understands your needs, speaks your language, and delivers instant value.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div key={feature.title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.4, delay: index * 0.07 }}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/8 hover:border-white/20 transition-all duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${feature.color}15` }}>
                    <Icon size={22} style={{ color: feature.color }} />
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{
                    backgroundColor: feature.status === 'Live' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.08)',
                    color: feature.status === 'Live' ? '#10B981' : '#6B7280',
                  }}>
                    {feature.status === 'Live' ? '● Live' : feature.status}
                  </span>
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Voice Team Callout */}
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
          className="mt-12 p-6 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <Mic size={16} className="text-primary" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">Sarah</p>
                <p className="text-gray-400 text-xs">Welcome & Marketing</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Mic size={16} className="text-purple-400" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">Adam</p>
                <p className="text-gray-400 text-xs">Technical Expert</p>
              </div>
            </div>
          </div>
          <p className="text-gray-500 text-sm">💬 Try it — click the chat button bottom right</p>
        </motion.div>
      </Container>
    </section>
  );
}