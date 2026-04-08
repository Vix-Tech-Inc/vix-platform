import { NextRequest, NextResponse } from 'next/server';
import { COUNTRIES, DEFAULT_COUNTRY } from '@/lib/constants/locations';
import { getExchangeRates } from '@/lib/utils/currency';

export async function GET(request: NextRequest) {
  try {
    // Get country from Vercel/Cloudflare headers
    const countryCode =
      request.headers.get('x-vercel-ip-country') ||
      request.headers.get('cf-ipcountry') ||
      request.headers.get('x-country-code') ||
      null;

    // Get city
    const city =
      request.headers.get('x-vercel-ip-city') ||
      request.headers.get('cf-ipcity') ||
      null;

    // Get timezone
    const timezone =
      request.headers.get('x-vercel-ip-timezone') ||
      null;

    // Get browser language from Accept-Language header
    const acceptLanguage =
      request.headers.get('accept-language') || 'en';
    const browserLanguage = acceptLanguage.split(',')[0].split('-')[0];

    // Look up country data
    const countryData = countryCode
      ? COUNTRIES[countryCode] || DEFAULT_COUNTRY
      : DEFAULT_COUNTRY;

    // Fetch exchange rates
    const exchangeRates = await getExchangeRates();

    return NextResponse.json({
      success: true,
      countryCode: countryCode || 'US',
      country: countryData,
      city: city ? decodeURIComponent(city) : null,
      timezone: timezone || countryData.timezone,
      browserLanguage,
      detectedLanguage:
        countryData.languages.includes(browserLanguage)
          ? browserLanguage
          : countryData.language,
      exchangeRates,
      timestamp: Date.now(),
    });

  } catch (error) {
    console.error('Location detection error:', error);
    return NextResponse.json({
      success: false,
      country: DEFAULT_COUNTRY,
      countryCode: 'US',
      city: null,
      timezone: 'UTC',
      browserLanguage: 'en',
      detectedLanguage: 'en',
      exchangeRates: { USD: 1 },
    });
  }
}