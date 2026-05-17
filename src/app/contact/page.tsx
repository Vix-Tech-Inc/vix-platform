'use client';

import type { Metadata } from 'next';
import { useState } from 'react';
import { Container } from '@/components/layout/Container';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  MessageSquare,
  Clock,
  CheckCircle,
} from 'lucide-react';
import { SITE_CONFIG } from '@/lib/constants/config';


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


const services = [
  { label: 'Software Development', value: 'software' },
  { label: 'Data Analytics & Big Data', value: 'data' },
  { label: 'AI & Machine Learning', value: 'ai' },
  { label: 'Technical Consulting', value: 'multiple' },
  { label: 'Not sure yet', value: 'unknown' },
];

const budgets = [
  'Under $2,000',
  '$2,000 — $5,000',
  '$5,000 — $20,000',
  '$20,000 — $50,000',
  '$50,000+',
];

const contactInfo = [
  {
    icon: Mail,
    label: 'Email Us',
    value: SITE_CONFIG.email,
    href: `mailto:${SITE_CONFIG.email}`,
    description: 'We respond within 24 hours',
  },
  {
    icon: Phone,
    label: 'Call Us',
    value: SITE_CONFIG.phone,
    href: `tel:${SITE_CONFIG.phone}`,
    description: 'Mon–Fri, 8am–6pm EAT',
  },
  {
    icon: MapPin,
    label: 'Visit Us',
    value: SITE_CONFIG.location,
    href: '#',
    description: 'By appointment only',
  },
];

type FormField = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    service: '',
    budget: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<FormField>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/leads/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          service: formData.service,
          budget: formData.budget,
          message: formData.message,
          source: 'contact_form',
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Submission failed');
      }

      setSubmitted(true);
    } catch (err) {
      console.error('Contact form error:', err);
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20">
      {/* Hero */}
      <section className="relative py-24 bg-gray-950 overflow-hidden">
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, rgba(0,102,255,0.15) 0%, transparent 60%)',
          }}
        />
        <Container className="relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-gray-400 text-sm font-medium mb-6">
            <MessageSquare size={14} className="text-primary" />
            Let&apos;s Start a Conversation
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6">
            Tell Us About{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-400">
              Your Project
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Whether you have a fully defined brief or just a rough idea — we
            want to hear it. Every great project starts with a conversation.
          </p>
        </Container>
      </section>

      {/* Contact Section */}
      <section className="py-24 bg-white">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Contact Info */}
            <div className="lg:col-span-1">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                Get in Touch
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                We work with startups, SMEs, and enterprises across East Africa
                and globally. No project is too small or too complex —
                let&apos;s talk.
              </p>

              <div className="space-y-6 mb-10">
                {contactInfo.map((item) => {
                  const Icon = item.icon;
                  return (

                    <a
                      key={item.label}
                      href={item.href}
                      className="flex items-start gap-4 group"
                    >
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon size={20} className="text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-400 mb-0.5">
                          {item.label}
                        </p>
                        <p className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
                          {item.value}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {item.description}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>

              {/* Response time */}
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="flex items-center gap-2 text-emerald-700 font-medium text-sm mb-1">
                  <Clock size={15} />
                  Fast Response Guarantee
                </div>
                <p className="text-emerald-600 text-xs leading-relaxed">
                  We respond to all inquiries within 24 hours on business days.
                  For urgent projects, call us directly.
                </p>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              {submitted ? (
                <div className="h-full flex items-center justify-center p-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-center">
                  <div>
                    <CheckCircle
                      size={56}
                      className="text-emerald-500 mx-auto mb-4"
                    />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      Message Received!
                    </h3>
                    <p className="text-gray-500 mb-2">
                      Thank you for reaching out. We&apos;ll review your
                      project and get back to you within 24 hours.
                    </p>
                    <p className="text-sm text-gray-400">
                      A confirmation has been sent to{' '}
                      <strong>{formData.email}</strong>
                    </p>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6 p-8 rounded-2xl border border-gray-100 bg-gray-50"
                >
                  {/* Error banner */}
                  {error && (
                    <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                      {error}
                    </div>
                  )}

                  {/* Name & Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Kamau"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@company.com"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      />
                    </div>
                  </div>

                  {/* Company & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name
                      </label>
                      <input
                        type="text"
                        name="company"
                        value={formData.company}
                        onChange={handleChange}
                        placeholder="Your Company Ltd"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="+254 700 000 000"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      />
                    </div>
                  </div>

                  {/* Service & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Service Needed *
                      </label>
                      <select
                        name="service"
                        required
                        value={formData.service}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      >
                        <option value="">Select a service</option>
                        {services.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Budget Range
                      </label>
                      <select
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm"
                      >
                        <option value="">Select budget range</option>
                        {budgets.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tell Us About Your Project *
                    </label>
                    <textarea
                      name="message"
                      required
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe your project, goals, challenges, and any specific requirements..."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors text-sm resize-none"
                    />
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-primary text-white font-semibold hover:bg-primary-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-primary/25"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        Send Message
                        <Send size={18} />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-gray-400 text-center">
                    By submitting this form you agree to our Privacy Policy.
                    We&apos;ll never share your information.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}