import { formatUyu, formatPercent } from '../../utils/format';
import { BPS, IRPF_DEDUCTIONS, NOTIONAL_INCOME_SHARE } from '../../data/taxParameters';
import type { TaxBreakdownData } from './taxLines';

interface IrpfDeductionDetailProps {
  data: TaxBreakdownData;
  darkMode: boolean;
}

export default function IrpfDeductionDetail({ data, darkMode }: IrpfDeductionDetailProps) {
  const textClass = darkMode ? 'text-gray-300' : 'text-gray-600';
  const row = (label: string, value?: string) => (
    <div data-line className={`flex justify-between gap-2 text-sm ${textClass}`}>
      <span>{label}</span>
      {value !== undefined && <span>{value}</span>}
    </div>
  );
  const childDeduction = data.familyDetail?.childDeduction ?? 0;
  const disabledChildDeduction = data.familyDetail?.disabledChildDeduction ?? 0;

  return (
    <>
      <p className={`text-xs ${textClass}`}>
        Se aplica la escala al {formatPercent(NOTIONAL_INCOME_SHARE)} del bruto y se resta el{' '}
        {formatPercent(IRPF_DEDUCTIONS.rate)} de las deducciones, o el {formatPercent(IRPF_DEDUCTIONS.highIncomeRate)}{' '}
        si el bruto supera {IRPF_DEDUCTIONS.highIncomeLimitBpc} BPC.
      </p>
      {data.appliedIrpfBracket && row(`• Tramo aplicado: ${data.appliedIrpfBracket.label}`)}
      {row(
        '• Jubilación y FRL',
        `${formatPercent(BPS.personalRetirementRate)} personal + ${formatPercent(BPS.frlRate)} FRL del sueldo ficto`,
      )}
      {(data.fonasaAmount ?? 0) > 0 && row('• FONASA pagado', formatUyu(data.fonasaAmount!))}
      {(data.fondoSolidaridad ?? 0) > 0 && row('• Fondo de Solidaridad y adicional', formatUyu(data.fondoSolidaridad!))}
      {childDeduction > 0 && row('• Deducción por hijos', formatUyu(childDeduction))}
      {disabledChildDeduction > 0 && row('• Deducción por hijos con discapacidad', formatUyu(disabledChildDeduction))}
    </>
  );
}
