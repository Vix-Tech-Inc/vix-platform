'use client';

import { cn } from '@/lib/utils/cn';
import { useLocation } from '@/lib/hooks/useLocation';
import {
  convertCurrency,
  formatCurrency,
} from '@/lib/utils/currency';

interface CurrencyDisplayProps {
  amountUSD: number;
  className?: string;
  compact?: boolean;
  showOriginal?: boolean;
}

export function CurrencyDisplay({
  amountUSD,
  className,
  compact = true,
  showOriginal = false,
}: CurrencyDisplayProps) {
  const { country, currency, exchangeRates } = useLocation();

  const converted = convertCurrency(amountUSD, currency, exchangeRates);
  const formatted = formatCurrency(
    converted,
    currency,
    country.currencySymbol,
    compact
  );

  return (
    <span className={cn('font-semibold', className)}>
      {formatted}
      {showOriginal && currency !== 'USD' && (
        <span className="text-xs font-normal text-gray-400 ml-1">
          (${amountUSD.toLocaleString()} USD)
        </span>
      )}
    </span>
  );
}

// ─── Price Range Display ──────────────────────────────────────
interface PriceRangeProps {
  minUSD: number;
  maxUSD?: number;
  className?: string;
  label?: string;
}

export function PriceRange({
  minUSD,
  maxUSD,
  className,
  label,
}: PriceRangeProps) {
  const { country, currency, exchangeRates } = useLocation();

  const minConverted = convertCurrency(minUSD, currency, exchangeRates);
  const minFormatted = formatCurrency(
    minConverted,
    currency,
    country.currencySymbol,
    true
  );

  const maxConverted = maxUSD
    ? convertCurrency(maxUSD, currency, exchangeRates)
    : null;
  const maxFormatted = maxConverted
    ? formatCurrency(
        maxConverted,
        currency,
        country.currencySymbol,
        true
      )
    : null;

  return (
    <div className={cn('', className)}>
      {label && (
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
      )}
      <span className="font-bold text-gray-900">
        {maxFormatted
          ? `${minFormatted} — ${maxFormatted}`
          : `From ${minFormatted}`}
      </span>
      {currency !== 'USD' && (
        <span className="text-xs text-gray-400 ml-1">
          {currency}
        </span>
      )}
    </div>
  );
}