import type { Locale } from '../seo/routes';

const TAGS: Record<Locale, string> = { es: 'es-UY', en: 'en-US' };

/** Formats a ratio such as 0.226 as "22,6%" */
export const formatPercent = (ratio: number, locale: Locale): string =>
  `${(ratio * 100).toLocaleString(TAGS[locale], { maximumFractionDigits: 2 })}%`;

/** Formats 88.8 as "88,8%", always with one decimal */
export const formatShare = (percent: number, locale: Locale): string =>
  `${percent.toLocaleString(TAGS[locale], { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/** UYU amount without the currency code, for running text */
export const formatPesos = (amount: number, locale: Locale): string => `$${amount.toLocaleString(TAGS[locale])}`;

/** "US$ 3.000" or "$ 124.380" */
export const formatMoney = (amount: number, currency: 'USD' | 'UYU', locale: Locale): string =>
  `${currency === 'USD' ? 'US$' : '$'} ${amount.toLocaleString(TAGS[locale])}`;

/** A number as it can be typed back into an amount field */
export const formatNumber = (value: number, locale: Locale): string =>
  value.toLocaleString(TAGS[locale], { maximumFractionDigits: 2 });

/** Never grouped: parseRate reads any separator as the decimal one */
export const formatRate = (rate: number, locale: Locale): string =>
  rate.toLocaleString(TAGS[locale], { maximumFractionDigits: 2, useGrouping: false });
