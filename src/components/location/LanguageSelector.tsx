'use client';

import { useLocation } from '@/lib/hooks/useLocation';
import { cn } from '@/lib/utils/cn';

interface LanguageSelectorProps {
  className?: string;
  variant?: 'minimal' | 'full';
}

export function LanguageSelector({
  className,
  variant = 'minimal',
}: LanguageSelectorProps) {
  const { language, changeLanguage, allLanguages } = useLocation();

  const topLanguages = ['en', 'sw', 'fr', 'de', 'ar'];

  if (variant === 'minimal') {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {topLanguages.map((code) => {
          const lang = allLanguages[code];
          if (!lang) return null;
          return (
            <button
              key={code}
              onClick={() => changeLanguage(code)}
              className={cn(
                'text-xs px-2 py-1 rounded-md transition-colors',
                language.code === code
                  ? 'bg-primary text-white'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              )}
              title={lang.name}
            >
              {lang.flag}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <select
      value={language.code}
      onChange={(e) => changeLanguage(e.target.value)}
      className={cn(
        'text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20',
        className
      )}
    >
      {Object.values(allLanguages).map((lang) => (
        <option key={lang.code} value={lang.code}>
          {lang.flag} {lang.name}
        </option>
      ))}
    </select>
  );
}