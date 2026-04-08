'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useLocation } from '@/lib/hooks/useLocation';
import { cn } from '@/lib/utils/cn';

export function LocationSelector() {
  const {
    country,
    language,
    changeCountry,
    changeLanguage,
    allCountries,
    allLanguages,
  } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'country' | 'language'>(
    'country'
  );

  const topCountries = [
    'KE', 'UG', 'TZ', 'RW', 'ET',
    'NG', 'GH', 'ZA', 'EG',
    'US', 'GB', 'DE', 'FR',
    'AE', 'IN', 'SG', 'CA', 'AU',
  ];

  return (
    <div className="relative">
      {/* Trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
      >
        <Globe size={15} />
        <span className="hidden sm:inline">
          {country.name}
        </span>
        <span className="text-xs text-gray-400">
          {country.currency}
        </span>
        <span className="text-base">{language.flag}</span>
        <ChevronDown
          size={13}
          className={cn(
            'transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 5 }}
              className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-gray-100 shadow-xl z-50 overflow-hidden"
            >
              {/* Tabs */}
              <div className="flex border-b border-gray-100">
                <button
                  onClick={() => setActiveTab('country')}
                  className={cn(
                    'flex-1 py-3 text-xs font-medium transition-colors',
                    activeTab === 'country'
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-gray-400 hover:text-gray-600'
                  )}
                >
                  🌍 Country & Currency
                </button>
                <button
                  onClick={() => setActiveTab('language')}
                  className={cn(
                    'flex-1 py-3 text-xs font-medium transition-colors',
                    activeTab === 'language'
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-gray-400 hover:text-gray-600'
                  )}
                >
                  🌐 Language
                </button>
              </div>

              <div className="max-h-64 overflow-y-auto">
                {activeTab === 'country' ? (
                  <div className="p-2">
                    {/* Current selection */}
                    <p className="text-xs text-gray-400 px-2 py-1.5 font-medium">
                      Current: {country.name} ({country.currency})
                    </p>

                    {/* Country list */}
                    <div className="space-y-0.5">
                      {topCountries.map((code) => {
                        const c = allCountries[code];
                        if (!c) return null;
                        const isSelected = country.code === code;

                        return (
                          <button
                            key={code}
                            onClick={() => {
                              changeCountry(code);
                              setIsOpen(false);
                            }}
                            className={cn(
                              'w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors',
                              isSelected
                                ? 'bg-primary/10 text-primary'
                                : 'hover:bg-gray-50 text-gray-700'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-gray-400 w-6">
                                {code}
                              </span>
                              <span>{c.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-400">
                                {c.currency}
                              </span>
                              {isSelected && (
                                <Check
                                  size={14}
                                  className="text-primary"
                                />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="p-2">
                    <p className="text-xs text-gray-400 px-2 py-1.5 font-medium">
                      Current: {language.nativeName}
                    </p>
                    <div className="space-y-0.5">
                      {Object.values(allLanguages).map((lang) => {
                        const isSelected =
                          language.code === lang.code;
                        return (
                          <button
                            key={lang.code}
                            onClick={() => {
                              changeLanguage(lang.code);
                              setIsOpen(false);
                            }}
                            className={cn(
                              'w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors',
                              isSelected
                                ? 'bg-primary/10 text-primary'
                                : 'hover:bg-gray-50 text-gray-700'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-lg">
                                {lang.flag}
                              </span>
                              <div className="text-left">
                                <span className="block text-sm">
                                  {lang.name}
                                </span>
                                <span className="block text-xs text-gray-400">
                                  {lang.nativeName}
                                </span>
                              </div>
                            </div>
                            {isSelected && (
                              <Check
                                size={14}
                                className="text-primary"
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-gray-100 bg-gray-50">
                <p className="text-xs text-gray-400 text-center">
                  Prices shown in{' '}
                  <strong className="text-gray-600">
                    {country.currency}
                  </strong>{' '}
                  · Auto-detected from your location
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}