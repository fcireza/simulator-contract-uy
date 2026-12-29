import type { Currency } from '../../hooks/useSimulationForm';
import type { TaxCalculationResult } from '../../utils/taxCalculator';

/** A result in the currency on screen, with lines that add up to the total after rounding */
export function buildReceipt(result: TaxCalculationResult, currency: Currency, rate: number) {
  const shown = (uyu: number) => Math.round(currency === 'USD' ? uyu / rate : uyu);
  const exempt = result.iraeExemptionApplied === 'full';
  const costs = [
    { label: 'Jubilación (BPS)', amount: result.bpsAmount ?? 0 },
    { label: 'Caja Profesional', amount: result.cajaProfesional },
    { label: 'Salud (FONASA)', amount: result.fonasaAmount ?? 0 },
    { label: 'IRPF', amount: result.irpf },
    { label: exempt ? 'IRAE, exonerado' : 'IRAE', amount: result.irae, keep: exempt },
    { label: 'IRPF por dividendos', amount: result.dividendTax },
    { label: 'Fondo de Solidaridad', amount: result.fondoSolidaridad },
    { label: 'Contador', amount: result.accountantCost },
    { label: 'Facturación electrónica', amount: result.facturacionCost },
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
