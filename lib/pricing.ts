/**
 * Price formatting.
 *
 * Prices are stored as small-denomination integers (paise / cents) so the CMS
 * number field stays integer-only and there is zero float rounding.
 *
 * Nothing is ever invented: if the amount is missing or invalid, the formatter
 * returns null and the UI renders the "Request a Quote" state instead.
 */

const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
  AED: 'AED ',
  SGD: 'S$',
};

const ZERO_DECIMAL_CURRENCIES = new Set(['JPY', 'KRW', 'VND', 'CLP', 'ISK']);

/** Normalise a currency code from the CMS ("inr", "Inr ", "" -> "INR"). */
export function normaliseCurrency(code: string | null | undefined): string {
  const clean = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (!clean) return 'INR';
  // Keep custom price formats sane: upto 5 chars, letters/numbers only.
  return clean.replace(/[^A-Z0-9]/g, '').slice(0, 5) || 'INR';
}

function currencySymbol(code: string | null | undefined): string {
  const currency = normaliseCurrency(code);
  return CURRENCY_SYMBOLS[currency] ?? '';
}

function isZeroDecimal(currency: string): boolean {
  return ZERO_DECIMAL_CURRENCIES.has(normaliseCurrency(currency));
}

function minorToMajor(amount: number, currency: string): number {
  return isZeroDecimal(currency) ? amount : amount / 100;
}

/**
 * Format a minor-unit amount for display.
 * Returns null when there is no usable price, so callers show "Request a Quote".
 */
export function formatPrice(
  amountMinor: number | null | undefined,
  currencyCode: string | null | undefined
): string | null {
  if (amountMinor === null || amountMinor === undefined) return null;
  const amount = Number(amountMinor);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const currency = normaliseCurrency(currencyCode);
  const major = minorToMajor(amount, currency);
  const digits = isZeroDecimal(currency) ? 0 : major % 1 === 0 ? 0 : 2;
  const symbol = currencySymbol(currency);

  const formatted = major.toLocaleString('en-IN', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  if (symbol) return `${symbol}${formatted}`;
  // Custom price formats (e.g. "USD", "KWD") keep their code as a prefix.
  return `${currency} ${formatted}`;
}

