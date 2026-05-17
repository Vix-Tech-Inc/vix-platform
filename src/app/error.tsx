'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { RefreshCw, Home } from 'lucide-react';
import { LOGO } from '@/lib/constants/config';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Vix Platform Error]', error);
  }, [error]);

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-6">
      {/* Subtle red glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(239,68,68,0.5) 0%, transparent 70%)',
        }}
      />

      <div className="relative text-center max-w-lg">
        {/* Logo + error indicator */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="relative">
            <div
              className="w-16 h-16 rounded-full overflow-hidden flex-shrink-0"
              style={{ border: '2px solid rgba(239,68,68,0.4)' }}
            >
              <Image
                src={LOGO.roundw}
                alt={LOGO.title}
                width={64}
                height={64}
                className="rounded-full object-cover opacity-80"
              />
            </div>
            {/* Red dot indicator */}
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 border-2 border-gray-950 flex items-center justify-center">
              <span className="text-white text-[8px] font-black leading-none">!</span>
            </div>
          </div>
          <span className="text-xs font-semibold tracking-widest text-red-400 uppercase">
            Error
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Something went wrong
        </h1>

        <p className="text-gray-400 text-lg mb-3 leading-relaxed">
          An unexpected error occurred. Please try again — if the problem
          persists, our team is here to help.
        </p>

        {/* Error digest for support reference */}
        {error.digest && (
          <p className="text-xs text-gray-600 mb-8 font-mono">
            Error ref: {error.digest}
          </p>
        )}

        {!error.digest && <div className="mb-8" />}

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-14">
          <button
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-white rounded-xl font-semibold hover:bg-primary/90 transition-colors shadow-lg shadow-primary/25"
          >
            <RefreshCw size={18} />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-gray-700 text-gray-300 rounded-xl font-semibold hover:border-gray-500 hover:text-white transition-colors"
          >
            <Home size={18} />
            Go Home
          </Link>
        </div>

        {/* Support nudge */}
        <div className="pt-8 border-t border-gray-800/60">
          <p className="text-sm text-gray-500">
            Still having trouble?{' '}
            <Link
              href="/contact"
              className="text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Contact our team
            </Link>{' '}
            and we&apos;ll resolve it within 24 hours.
          </p>
        </div>
      </div>
    </div>
  );
}