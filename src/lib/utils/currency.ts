// ─── Currency Utilities ───────────────────────────────────────

// Static exchange rates (fallback when API unavailable)
// Updated periodically
const FALLBACK_RATES: Record<string, number> = {
  USD: 1,
  KES: 129,
  UGX: 3750,
  TZS: 2520,
  RWF: 1300,
  ETB: 56,
  NGN: 1550,
  GHS: 15.2,
  ZAR: 18.5,
  EGP: 48,
  GBP: 0.79,
  EUR: 0.92,
  AED: 3.67,
  INR: 83.5,
  SGD: 1.34,
  CAD: 1.36,
  AUD: 1.53,
  CHF: 0.89,
  JPY: 149,
  BRL: 4.97,
};

// Cache for exchange rates
let ratesCache: { rates: Record<string, number>; timestamp: number } | null = null;
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

// ─── Fetch live exchange rates ────────────────────────────────
export async function getExchangeRates(): Promise<Record<string, number>> {
  // Return cached rates if fresh
  if (ratesCache && Date.now() - ratesCache.timestamp < CACHE_DURATION) {
    return ratesCache.rates;
  }

  try {
    const apiKey = process.env.EXCHANGE_RATE_API_KEY;
    if (!apiKey) return FALLBACK_RATES;

    const res = await fetch(
      `https://v6.exchangerate-api.com/v6/${apiKey}/latest/USD`,
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) return FALLBACK_RATES;

    const data = await res.json();
    if (data.result === 'success') {
      ratesCache = {
        rates: data.conversion_rates,
        timestamp: Date.now(),
      };
      return data.conversion_rates;
    }

    return FALLBACK_RATES;
  } catch {
    return FALLBACK_RATES;
  }
}

// ─── Convert USD to target currency ──────────────────────────
export function convertCurrency(
  amountUSD: number,
  targetCurrency: string,
  rates: Record<string, number>
): number {
  const rate = rates[targetCurrency] || 1;
  return amountUSD * rate;
}

// ─── Format currency for display ─────────────────────────────
export function formatCurrency(
  amount: number,
  currency: string,
  symbol: string,
  compact = false
): string {
  if (compact && amount >= 1000000) {
    return `${symbol}${(amount / 1000000).toFixed(1)}M`;
  }
  if (compact && amount >= 1000) {
    return `${symbol}${(amount / 1000).toFixed(0)}K`;
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount);
}

// ─── Format price range ───────────────────────────────────────
export function formatPriceRange(
  minUSD: number,
  maxUSD: number | null,
  currency: string,
  symbol: string,
  rates: Record<string, number>
): string {
  const min = convertCurrency(minUSD, currency, rates);
  const minFormatted = formatCurrency(min, currency, symbol, true);

  if (!maxUSD) return `From ${minFormatted}`;

  const max = convertCurrency(maxUSD, currency, rates);
  const maxFormatted = formatCurrency(max, currency, symbol, true);

  return `${minFormatted} — ${maxFormatted}`;
}