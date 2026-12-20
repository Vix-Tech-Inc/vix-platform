import type { NextRequest } from 'next/server';

export const VISITOR_COOKIE = 'vix_vid';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days, sliding: renewed on every response
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Returns the visitor's ID from the cookie, or mints a new one. */
export function resolveVisitor(request: NextRequest): string {
  const existing = request.cookies.get(VISITOR_COOKIE)?.value;
  return existing && UUID_RE.test(existing) ? existing : crypto.randomUUID();
}

export function newVisitorId(): string {
  return crypto.randomUUID();
}

function cookieString(visitorId: string): string {
  const parts = [
    `${VISITOR_COOKIE}=${visitorId}`,
    'Path=/',
    `Max-Age=${MAX_AGE_SECONDS}`,
    'HttpOnly',
    'SameSite=Lax',
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

/** Response headers that (re)issue the visitor cookie. */
export function responseHeaders(
  visitorId: string,
  base: Record<string, string> = {}
): Headers {
  const headers = new Headers(base);
  headers.append('Set-Cookie', cookieString(visitorId));
  return headers;
}