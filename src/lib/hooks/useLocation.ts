'use client';

import { useEffect, useCallback } from 'react';
import { useLocationStore } from '@/lib/stores/locationStore';
import {
  COUNTRIES,
  LANGUAGES,
  DEFAULT_COUNTRY,
  DEFAULT_LANGUAGE,
} from '@/lib/constants/locations';

export function useLocation() {
  const {
    country,
    language,
    currency,
    exchangeRates,
    isDetecting,
    isDetected,
    userOverride,
    setCountry,
    setLanguage,
    setCurrency,
    setExchangeRates,
    setDetecting,
    setDetected,
    setUserOverride,
    reset,
  } = useLocationStore();

  // Auto-detect location on mount
  useEffect(() => {
    if (isDetected || userOverride) return;

    const detect = async () => {
      setDetecting(true);
      try {
        const res = await fetch('/api/location/detect');
        if (!res.ok) return;

        const data = await res.json();
        if (!data.success) return;

        // Set country
        const countryData =
          COUNTRIES[data.countryCode] || DEFAULT_COUNTRY;
        setCountry(countryData);

        // Set language
        const langCode = data.detectedLanguage || 'en';
        const langData = LANGUAGES[langCode] || DEFAULT_LANGUAGE;
        setLanguage(langData);

        // Set exchange rates
        if (data.exchangeRates) {
          setExchangeRates(data.exchangeRates);
        }

        setDetected(true);
      } catch (error) {
        console.error('Location detection failed:', error);
      } finally {
        setDetecting(false);
      }
    };

    detect();
  }, [
    isDetected,
    userOverride,
    setCountry,
    setLanguage,
    setExchangeRates,
    setDetecting,
    setDetected,
  ]);

  // Change country manually
  const changeCountry = useCallback(
    (countryCode: string) => {
      const countryData = COUNTRIES[countryCode];
      if (!countryData) return;
      setCountry(countryData);
      setUserOverride(true);
    },
    [setCountry, setUserOverride]
  );

  // Change language manually
  const changeLanguage = useCallback(
    (langCode: string) => {
      const langData = LANGUAGES[langCode];
      if (!langData) return;
      setLanguage(langData);
      setUserOverride(true);
    },
    [setLanguage, setUserOverride]
  );

  // Change currency manually
  const changeCurrency = useCallback(
    (currencyCode: string) => {
      setCurrency(currencyCode);
      setUserOverride(true);
    },
    [setCurrency, setUserOverride]
  );

  return {
    country,
    language,
    currency,
    exchangeRates,
    isDetecting,
    isDetected,
    userOverride,
    changeCountry,
    changeLanguage,
    changeCurrency,
    reset,
    allCountries: COUNTRIES,
    allLanguages: LANGUAGES,
  };
}