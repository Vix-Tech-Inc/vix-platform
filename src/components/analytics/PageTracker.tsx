'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useLocationStore } from '@/lib/stores/locationStore';

export function PageTracker() {
  const pathname = usePathname();
  const { country, language } = useLocationStore();

  useEffect(() => {
    // Skip admin pages
    if (pathname.startsWith('/admin')) return;

    const track = async () => {
      try {
        await fetch('/api/analytics/track', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'page_view',
            eventName: 'page_view',
            properties: { path: pathname },
            country: country.name,
            countryCode: country.code,
            language: language.code,
          }),
        });
      } catch {
        // Silent fail
      }
    };

    // Small delay to avoid tracking quick navigations
    const timer = setTimeout(track, 500);
    return () => clearTimeout(timer);
  }, [pathname, country, language]);

  return null;
}