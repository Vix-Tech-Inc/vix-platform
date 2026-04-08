import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CountryData, LanguageData } from '@/lib/constants/locations';
import { DEFAULT_COUNTRY, DEFAULT_LANGUAGE } from '@/lib/constants/locations';

interface LocationStore {
  country: CountryData;
  language: LanguageData;
  currency: string;
  exchangeRates: Record<string, number>;
  isDetecting: boolean;
  isDetected: boolean;
  userOverride: boolean;

  setCountry: (country: CountryData) => void;
  setLanguage: (language: LanguageData) => void;
  setCurrency: (currency: string) => void;
  setExchangeRates: (rates: Record<string, number>) => void;
  setDetecting: (detecting: boolean) => void;
  setDetected: (detected: boolean) => void;
  setUserOverride: (override: boolean) => void;
  reset: () => void;
}

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      country: DEFAULT_COUNTRY,
      language: DEFAULT_LANGUAGE,
      currency: 'USD',
      exchangeRates: { USD: 1 },
      isDetecting: false,
      isDetected: false,
      userOverride: false,

      setCountry: (country) =>
        set({ country, currency: country.currency }),
      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),
      setExchangeRates: (exchangeRates) => set({ exchangeRates }),
      setDetecting: (isDetecting) => set({ isDetecting }),
      setDetected: (isDetected) => set({ isDetected }),
      setUserOverride: (userOverride) => set({ userOverride }),
      reset: () =>
        set({
          country: DEFAULT_COUNTRY,
          language: DEFAULT_LANGUAGE,
          currency: 'USD',
          userOverride: false,
        }),
    }),
    {
      name: 'vix-location',
      // Only persist user overrides
      partialize: (state) =>
        state.userOverride
          ? {
              country: state.country,
              language: state.language,
              currency: state.currency,
              userOverride: state.userOverride,
            }
          : {},
    }
  )
);