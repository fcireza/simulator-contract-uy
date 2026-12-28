/**
 * Reads a non-negative es-UY amount. Groups of exactly three digits after a separator mark thousands
 * ("5.000", "5,000"); any other single separator is the decimal one. Returns null for anything else.
 */
export function parseNumber(text: string): number | null {
  const value = text.trim();
  let normalized: string;
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(value)) normalized = value.replace(/\./g, '').replace(',', '.');
  else if (/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(value)) normalized = value.replace(/,/g, '');
  else if (/^\d+([.,]\d+)?$/.test(value)) normalized = value.replace(',', '.');
  else return null;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Reads an exchange rate: its only separator is always the decimal one, so "39,125" is 39.125. */
export function parseRate(text: string): number | null {
  const value = text.trim();
  return /^\d+([.,]\d+)?$/.test(value) ? Number(value.replace(',', '.')) : null;
}
