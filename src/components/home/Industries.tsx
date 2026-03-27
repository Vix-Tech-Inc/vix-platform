'use client';

import { motion } from 'framer-motion';
import {
  Building2,
  Heart,
  ShoppingCart,
  GraduationCap,
  Leaf,
  Landmark,
  Truck,
  Hotel,
} from 'lucide-react';
import { Container } from '@/components/layout/Container';

const industries = [
  {
    icon: Landmark,
    name: 'Finance & Banking',
    description: 'Fintech solutions, payment systems, and data analytics for financial institutions.',
    color: '#0066FF',
  },
  {
    icon: Heart,
    name: 'Healthcare',
    description: 'Digital health platforms, patient management systems, and medical data analytics.',
    color: '#EF4444',
  },
  {
    icon: ShoppingCart,
    name: 'Retail & E-commerce',
    description: 'Scalable e-commerce platforms, inventory systems, and customer analytics.',
    color: '#F59E0B',
  },
  {
    icon: GraduationCap,
    name: 'Education & EdTech',
    description: 'Learning management systems, adaptive education platforms, and student analytics.',
    color: '#8B5CF6',
  },
  {
    icon: Leaf,
    name: 'Agriculture & AgriTech',
    description: 'Smart farming solutions, crop monitoring systems, and agricultural data intelligence.',
    color: '#10B981',
  },
  {
    icon: Building2,
    name: 'Real Estate & PropTech',
    description: 'Property management platforms, virtual tours, and real estate market analytics.',
    color: '#06B6D4',
  },
  {
    icon: Truck,
    name: 'Logistics & Supply Chain',
    description: 'Fleet management, route optimization, and supply chain visibility solutions.',
    color: '#F97316',
  },
  {
    icon: Hotel,
    name: 'Hospitality & Tourism',
    description: 'Booking platforms, guest experience systems, and hospitality analytics.',
    color: '#EC4899',
  },
];

export function Industries() {
  return (
    <section className="py-24 bg-gray-50 relative overflow-hidden">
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
            Industries We Serve
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
          >
            Technology Solutions Across{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-600">
              Every Sector
            </span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg text-gray-500 max-w-2xl mx-auto"
          >
            We bring deep technical expertise to diverse industries — delivering
            tailored solutions that understand the unique challenges of each
            sector.
          </motion.p>
        </div>

        {/* Industries Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {industries.map((industry, index) => {
            const Icon = industry.icon;
            return (
              <motion.div
                key={industry.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="group p-6 rounded-2xl bg-white border border-gray-100 hover:border-gray-200 hover:shadow-lg transition-all duration-300 cursor-default"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 duration-300"
                  style={{ backgroundColor: `${industry.color}15` }}
                >
                  <Icon
                    size={22}
                    style={{ color: industry.color }}
                  />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">
                  {industry.name}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">
                  {industry.description}
                </p>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-12"
        >
          <p className="text-gray-400 text-sm">
            Don't see your industry?{' '}
            
              href="/contact"
              className="text-primary font-medium hover:underline"
            >
              Let's talk — we build for any domain.
            </a>
          </p>
        </motion.div>
      </Container>
    </section>
  );
}