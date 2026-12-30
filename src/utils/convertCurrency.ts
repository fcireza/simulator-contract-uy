import type { Locale } from '../seo/routes';
import { formatNumber } from './format';
import { parseNumber, parseRate } from './parseNumber';

/**
 * Convert a monetary value between USD and UYU.
 *
 * @param value - The amount to convert
 * @param rate - The exchange rate (UYU per 1 USD)
 * @param direction - 'toUYU' (multiply) or 'toUSD' (divide)
 * @returns The converted value rounded to 2 decimals, or NaN if rate is invalid
 */
export function convertCurrency(value: number, rate: number, direction: 'toUYU' | 'toUSD'): number {
  if (!rate || rate <= 0 || Number.isNaN(rate)) {
    return NaN;
  }

  const raw = direction === 'toUYU' ? value * rate : value / rate;
  return Math.round(raw * 100) / 100;
}

type Currency = 'USD' | 'UYU';

const RATE_ERROR: Record<Locale, (currency: Currency) => string> = {
  es: (currency) => `No se puede convertir a ${currency}: tipo de cambio inválido`,
  en: (currency) => `Cannot convert to ${currency}: invalid exchange rate`,
};

/** Text of an amount in the currency on screen, converted when it was typed in the other one */
export function amountIn(
  amount: { text: string; currency: Currency },
  currency: Currency,
  rate: string,
  locale: Locale,
) {
  const rateValue = parseRate(rate) ?? 0;
  const typed = parseNumber(amount.text);
  const converted =
    amount.currency !== currency && typed !== null
      ? convertCurrency(typed, rateValue, currency === 'UYU' ? 'toUYU' : 'toUSD')
      : NaN;
  return {
    text: Number.isNaN(converted) ? amount.text : formatNumber(converted, locale),
    error:
      rateValue <= 0 && (currency === 'UYU' || amount.currency !== currency) ? RATE_ERROR[locale](currency) : undefined,
  };
}
