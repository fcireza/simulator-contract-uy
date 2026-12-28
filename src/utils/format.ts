export const formatUyu = (amount: number): string => `$${amount.toLocaleString('es-UY')} UYU`;

export const formatUsd = (amount: number): string => `US$ ${amount.toLocaleString('en-US')}`;

/** Formats a ratio such as 0.226 as "22,6%" */
export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toLocaleString('es-UY', { maximumFractionDigits: 2 })}%`;

/** UYU amount without the currency code, for running text */
export const formatPesos = (amount: number): string => `$${amount.toLocaleString('es-UY')}`;
