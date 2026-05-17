import type { Metadata } from 'next';
import { AdminNav } from '@/components/admin/AdminNav';
import Link from 'next/link';
import Image from 'next/image';
import { LOGO } from '@/lib/constants/config';
import {
  
  RefreshCw,
  Eye,
  Clock,
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Admin — Vix Technologies',
  robots: 'noindex, nofollow',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Top nav bar */}
      <div className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2"
            >
              {/* Logo with round white 2px solid border */}
              <div
                className="rounded-full shrink-0 overflow-hidden"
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
              <div className='ml-2'>
                <h1 className="text-white font-bold text-xl">Dashboard</h1>
                <p className="text-gray-400 text-xs mt-0.5">
                  Overview of platform performance
                </p>
              </div>
            </Link>

            {/* Navigation */}
            <AdminNav />

            {/* View site */}
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors"
            >
              <Eye size={13} />
              <span className="hidden sm:inline">View Site</span>
            </Link>
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}