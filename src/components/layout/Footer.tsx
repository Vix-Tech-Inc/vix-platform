import Link from 'next/link';
import Image from 'next/image';
import { Container } from './Container';
import { SITE_CONFIG, SERVICES, LOGO } from '@/lib/constants/config';
import { Mail, Phone, MapPin, Github, Linkedin, Twitter } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="text-gray-400" style={{ backgroundColor: '#031244' }}>
      {/* Main Footer */}
      <Container>
        <div className="py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link href="/" className="flex items-center gap-3 mb-4">
              {/* Logo with round white 2px solid border */}
              <div
                className="rounded-full flex-shrink-0 overflow-hidden"
                style={{ border: '2px solid white', lineHeight: 0 }}
              >
                {/* <Image
                  src={LOGO.roundw}
                  alt={LOGO.title}
                  width={44}
                  height={44}
                  className="rounded-full object-cover"
                /> */}
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-white text-lg leading-none block">
                  {SITE_CONFIG.name}
                </span>
                <span className="text-xs text-gray-400 leading-none">
                  Incorporation
                </span>
              </div>
            </Link>
            <p className="text-sm text-orange-400 leading-relaxed mb-6">
              {SITE_CONFIG.tagline}
            </p>
            {/* Social Links */}
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-9 h-9 rounded-lg bg-gray-700 text-orange-400 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin size={16} />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-lg bg-gray-700 text-orange-400 flex items-center justify-center hover:bg-primary hover:text-gray-300 transition-colors"
                aria-label="GitHub"
              >
                <Github size={16} />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-lg bg-gray-700 text-orange-400 flex items-center justify-center hover:bg-primary hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter size={16} />
              </a>
            </div>
          </div>

          {/* Services Column */}
          <div>
            <h4 className="text-orange-400 font-semibold mb-4">Services</h4>
            <ul className="space-y-3">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link
                    href={service.href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="text-orange-400 font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              {[
                { label: 'About Us', href: '/about' },
                { label: 'Our Work', href: '/solutions' },
                { label: 'Contact', href: '/contact' },
                { label: 'Privacy Policy', href: '/privacy' },
                { label: 'Terms of Service', href: '/terms' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="text-orange-400 font-semibold mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-sm">
                <MapPin size={15} className="text-orange-400 flex-shrink-0" />
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(SITE_CONFIG.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.location}
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Mail size={15} className="text-orange-400 flex-shrink-0" />
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm">
                <Phone size={15} className="text-orange-400 flex-shrink-0" />
                <a
                  href={`tel:${SITE_CONFIG.phone}`}
                  className="hover:text-white transition-colors"
                >
                  {SITE_CONFIG.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800" style={{ backgroundColor: '#292c35' }}>
        <Container>
          <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-gray-300">
              © {currentYear} {SITE_CONFIG.name}. All rights reserved.
            </p>
            <p className="text-xs text-gray-500">
              Est. {SITE_CONFIG.founded} · {SITE_CONFIG.location}
            </p>
          </div>
        </Container>
      </div>
    </footer>
  );
}