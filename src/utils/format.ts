/** Formats a ratio such as 0.226 as "22,6%" */
export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toLocaleString('es-UY', { maximumFractionDigits: 2 })}%`;

/** Formats 88.8 as "88,8%", always with one decimal */
export const formatShare = (percent: number): string =>
  `${percent.toLocaleString('es-UY', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/** UYU amount without the currency code, for running text */
export const formatPesos = (amount: number): string => `$${amount.toLocaleString('es-UY')}`;

/** "US$ 3.000" or "$ 124.380" */
export const formatMoney = (amount: number, currency: 'USD' | 'UYU'): string =>
  `${currency === 'USD' ? 'US$' : '$'} ${amount.toLocaleString('es-UY')}`;

/** A number as it can be typed back into an amount field */
export const formatNumber = (value: number): string => value.toLocaleString('es-UY', { maximumFractionDigits: 2 });

/** Never grouped: parseRate reads any separator as the decimal one */
export const formatRate = (rate: number): string =>
  rate.toLocaleString('es-UY', { maximumFractionDigits: 2, useGrouping: false });
