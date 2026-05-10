'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navigation } from './Navigation';
import { Container } from './Container';
import { LocationSelector } from '@/components/location/LocationSelector';
import { SITE_CONFIG, LOGO } from '@/lib/constants/config';


export function Header() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled
        ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-100'
        : 'bg-transparent'
        }`}
    >
      <Container>
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 mb-4">
            {/* Logo with round white 2px solid border */}
            <div
              className="rounded-full flex-shrink-0 overflow-hidden"
              style={{ border: '2px solid white', lineHeight: 0 }}
            >
              <Image
                src={LOGO.roundw}
                alt={LOGO.title}
                width={44}
                height={44}
                className="rounded-full object-cover"
              />
            </div>
            <div className="hidden sm:block">
              <span
                className={`font-bold text-lg leading-none block ${scrolled ? 'text-gray-900' : 'text-white'
                  }`}
              >
                {SITE_CONFIG.name}
              </span>
              <span className="text-xs text-gray-400 leading-none">
                Incorporation
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <Navigation />

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Location Selector */}
            <LocationSelector />

            {/* CTA Button */}
            <div className="hidden md:block">
              <Link
                href="/contact"
                className="btn-primary text-sm px-5 py-2.5"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </header>
  );
}