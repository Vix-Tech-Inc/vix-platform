import Link from 'next/link';
import Image from 'next/image';
import { Home, ArrowRight } from 'lucide-react';
import { LOGO } from '@/lib/constants/config';

const quickLinks = [
  { label: 'Software Development', href: '/solutions/software-development', color: 'text-blue-400 hover:text-blue-300' },
  { label: 'Data Intelligence',    href: '/solutions/data-intelligence',    color: 'text-emerald-400 hover:text-emerald-300' },
  { label: 'AI & ML Solutions',    href: '/solutions/ai-ml-solutions',      color: 'text-purple-400 hover:text-purple-300' },
  { label: 'About Vix',            href: '/about',                          color: 'text-gray-400 hover:text-gray-300' },
  { label: 'Contact Us',           href: '/contact',                        color: 'text-gray-400 hover:text-gray-300' },
];

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-6">
      {/* Subtle glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0,102,255,0.4) 0%, transparent 70%)',
        }}
      />

      <div className="relative text-center max-w-xl">
        {/* Logo + 404 */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div
            className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0"
            style={{ border: '2px solid white' }}
          >
            <Image
              src={LOGO.roundw}
              alt={LOGO.title}
              width={64}
              height={64}
              className="rounded-full object-cover"
            />
          </div>
          <span className="text-xs font-semibold tracking-widest text-primary uppercase">
            404
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Page not found
        </h1>

        <p className="text-gray-400 text-lg mb-10 leading-relaxed max-w-md mx-auto">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
          Let&apos;s get you back on track.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
          >
            <Home size={18} />
            Back to Home
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-700 text-gray-300 rounded-xl font-semibold hover:border-gray-500 hover:text-white transition-colors"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Quick links */}
        <div className="pt-8 border-t border-gray-800/60">
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-5">
            Explore our solutions
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {quickLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${link.color}`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}