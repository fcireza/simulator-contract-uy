import type { Currency } from '../../hooks/useSimulationForm';
import type { TaxCalculationResult } from '../../utils/taxCalculator';
import type { Locale } from '../../seo/routes';

const LABELS = {
  es: {
    bps: 'Jubilación (BPS)',
    caja: 'Caja Profesional',
    fonasa: 'Salud (FONASA)',
    irpf: 'IRPF',
    iraeExempt: 'IRAE, exonerado',
    irae: 'IRAE',
    dividends: 'IRPF por dividendos',
    fondo: 'Fondo de Solidaridad',
    accountant: 'Contador',
    invoicing: 'Facturación electrónica',
  },
  en: {
    bps: 'Retirement (BPS)',
    caja: 'Caja Profesional',
    fonasa: 'Health (FONASA)',
    irpf: 'IRPF',
    iraeExempt: 'IRAE, exempt',
    irae: 'IRAE',
    dividends: 'IRPF on dividends',
    fondo: 'Fondo de Solidaridad',
    accountant: 'Accountant',
    invoicing: 'E-invoicing',
  },
};

/** A result in the currency on screen, with lines that add up to the total after rounding */
export function buildReceipt(result: TaxCalculationResult, currency: Currency, rate: number, locale: Locale) {
  const label = LABELS[locale];
  const shown = (uyu: number) => Math.round(currency === 'USD' ? uyu / rate : uyu);
  const exempt = result.iraeExemptionApplied === 'full';
  const costs = [
    { label: label.bps, amount: result.bpsAmount ?? 0 },
    { label: label.caja, amount: result.cajaProfesional },
    { label: label.fonasa, amount: result.fonasaAmount ?? 0 },
    { label: label.irpf, amount: result.irpf },
    { label: exempt ? label.iraeExempt : label.irae, amount: result.irae, keep: exempt },
    { label: label.dividends, amount: result.dividendTax },
    { label: label.fondo, amount: result.fondoSolidaridad },
    { label: label.accountant, amount: result.accountantCost },
    { label: label.invoicing, amount: result.facturacionCost },
  ].filter((line) => line.amount > 0 || line.keep);

  const gross = shown(result.incomeUyu);
  const net = shown(result.netUyu);
  const lines = costs.map(({ label, amount }) => ({ label, amount: shown(amount) }));
  // The net stops at 0, so then the lines are more than what was billed
  const exceeded = costs.reduce((sum, line) => sum + line.amount, 0) > result.incomeUyu;
  if (!exceeded && lines.length > 0) {
    const largest = lines.reduce((a, b) => (b.amount > a.amount ? b : a));
    largest.amount += gross - net - lines.reduce((sum, line) => sum + line.amount, 0);
  }

  return {
    gross,
    net,
    lines,
    exceeded,
    netShare: result.incomeUyu > 0 ? (result.netUyu / result.incomeUyu) * 100 : 0,
    vat: shown(result.vat),
    oneOff: shown(result.escribanaOneOff),
  };
}
