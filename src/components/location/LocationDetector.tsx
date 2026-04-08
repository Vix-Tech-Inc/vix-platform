'use client';

import { useEffect } from 'react';
import { useLocation } from '@/lib/hooks/useLocation';

// Silent background component — just triggers detection
export function LocationDetector() {
  const { isDetected } = useLocation();

  useEffect(() => {
    // Detection happens automatically in useLocation hook
  }, [isDetected]);

  return null;
}