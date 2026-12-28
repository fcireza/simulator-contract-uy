export const formatUyu = (amount: number): string => `$${amount.toLocaleString('es-UY')} UYU`;

export const formatUsd = (amount: number): string => `US$ ${amount.toLocaleString('es-UY')}`;

/** Formats a ratio such as 0.226 as "22,6%" */
export const formatPercent = (ratio: number): string =>
  `${(ratio * 100).toLocaleString('es-UY', { maximumFractionDigits: 2 })}%`;

/** Formats 88.8 as "88,8%", always with one decimal */
export const formatShare = (percent: number): string =>
  `${percent.toLocaleString('es-UY', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

/** UYU amount without the currency code, for running text */
export const formatPesos = (amount: number): string => `$${amount.toLocaleString('es-UY')}`;
