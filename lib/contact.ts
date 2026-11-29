/**
 * Contact helpers: WhatsApp deep links + mailto links.
 * No form backend, no database — the inquiry form composes a WhatsApp message.
 */

/** Normalise a phone number to digits only, keeping the country code. */
export function normalisePhone(input: string | null | undefined): string {
  if (!input) return '';
  return String(input).replace(/[^\d]/g, '');
}

/** Pretty display version: +91 75007 43534 */
export function formatPhone(input: string | null | undefined): string {
  const digits = normalisePhone(input);
  if (!digits) return '';
  if (digits.startsWith('91') && digits.length === 12) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return `+${digits}`;
}

/**
 * Build a wa.me link with an optional pre-filled message.
 * Returns null when no phone number has been configured in the CMS.
 */
export function whatsappLink(
  phone: string | null | undefined,
  message?: string
): string | null {
  const digits = normalisePhone(phone);
  if (!digits) return null;
  const base = `https://wa.me/${digits}`;
  if (!message || !message.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function mailtoLink(
  email: string | null | undefined,
  subject?: string,
  body?: string
): string | null {
  const clean = typeof email === 'string' ? email.trim() : '';
  if (!clean) return null;
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return query ? `mailto:${clean}?${query}` : `mailto:${clean}`;
}

export function telLink(phone: string | null | undefined): string | null {
  const formatted = formatPhone(phone);
  return formatted ? `tel:${formatted.replace(/\s/g, '')}` : null;
}

/** Strip protocol/www and trailing slash for display. */
export function displayUrl(url: string | null | undefined, fallback = ''): string {
  if (!url) return fallback;
  return String(url)
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

/** @handle from an Instagram or YouTube profile URL. */
export function socialHandle(url: string | null | undefined): string {
  if (!url) return '';
  try {
    const parsed = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
    const segment = parsed.pathname.split('/').filter(Boolean).pop() ?? '';
    return segment.startsWith('@') ? segment : `@${segment}`;
  } catch {
    return '';
  }
}
