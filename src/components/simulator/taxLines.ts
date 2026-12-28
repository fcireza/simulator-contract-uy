import type { TaxCalculationResult } from '../../utils/taxCalculator';
import { BPS, DIVIDEND_TAX_RATE, IRAE_RATE } from '../../data/taxParameters';
import { formatPercent, formatPesos } from '../../utils/format';
import { FONASA_MINIMUM } from '../../data/guideData';

export type TaxBreakdownData = Partial<TaxCalculationResult>;

export interface TaxLine {
  id: 'retirement' | 'fonasa' | 'caja' | 'irpf' | 'irae' | 'dividends' | 'fondo';
  label: string;
  amount: number;
}

function fonasaLabel({ fonasaRate, fonasaAmount }: TaxBreakdownData): string {
  if (fonasaRate === undefined) return 'FONASA (monto fijo)';
  const rate = formatPercent(fonasaRate);
  return fonasaAmount === FONASA_MINIMUM
    ? `FONASA (${rate}, mínimo ${formatPesos(FONASA_MINIMUM)})`
    : `FONASA (${rate})`;
}

/** Monthly taxes and contributions of a result, one line each */
export function getTaxLines(data: TaxBreakdownData): TaxLine[] {
  const exempt = data.iraeExemptionApplied === 'full';
  const lines: (TaxLine & { show?: boolean })[] = [
    {
      id: 'retirement',
      label: `Jubilación BPS + FRL (${formatPercent(data.bpsRate ?? BPS.retirementRate + BPS.frlRate)})`,
      amount: data.bpsAmount ?? 0,
    },
    { id: 'fonasa', label: fonasaLabel(data), amount: data.fonasaAmount ?? 0 },
    { id: 'caja', label: 'Caja Profesional', amount: data.cajaProfesional ?? 0 },
    { id: 'irpf', label: 'IRPF', amount: data.irpf ?? 0 },
    {
      id: 'irae',
      label: exempt ? 'IRAE (exonerado)' : `IRAE (${formatPercent(IRAE_RATE)})`,
      amount: data.irae ?? 0,
      show: exempt,
    },
    {
      id: 'dividends',
      label: `IRPF sobre dividendos (${formatPercent(DIVIDEND_TAX_RATE)})`,
      amount: data.dividendTax ?? 0,
    },
    { id: 'fondo', label: 'Fondo de Solidaridad', amount: data.fondoSolidaridad ?? 0 },
  ];
  return lines.filter((line) => line.amount > 0 || line.show);
}
