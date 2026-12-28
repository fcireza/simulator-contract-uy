import type { TaxCalculationResult, TaxRegime } from '../../utils/taxCalculator';
import { formatUyu, formatUsd, formatPercent, formatShare } from '../../utils/format';
import StructureComparisonTable from './StructureComparisonTable';
import EstimateNotices from './EstimateNotices';
import { getTaxLines } from './taxLines';
import { comparisonColumns, comparisonTableRows } from '../../data/guideData';
import { VAT_RATE } from '../../data/taxParameters';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

interface RegimeComparisonProps {
  /** In the order compareRegimes returns them */
  results: TaxCalculationResult[];
}

const regimeKeys: TaxRegime[] = ['unipersonal', 'sas-con-caja', 'sas-sin-caja'];

export default function RegimeComparison({ results }: RegimeComparisonProps) {
  const { darkMode } = useDarkModeContext();
  const bestNetUyu = Math.max(...results.map((r) => r.netUyu));

  return (
    <div className={`w-full ${darkMode ? 'text-white' : 'text-gray-900'}`}>
      <div className="grid md:grid-cols-3 gap-4">
        {results.map((result, index) => {
          const regime = regimeKeys[index];
          const isBest = result.netUyu === bestNetUyu;
          const mutedClass = isBest ? 'text-green-100' : darkMode ? 'text-gray-300' : 'text-gray-600';
          const amountClass = isBest ? 'text-green-100' : 'text-red-700 dark:text-red-300';
          const takeHomePct = formatShare(result.incomeUyu > 0 ? (result.netUyu / result.incomeUyu) * 100 : 0);
          const services = result.accountantCost + result.facturacionCost;
          const row = (label: string, value: string, valueClass = amountClass) => (
            <div key={label} data-line className="flex justify-between gap-2">
              <span className={mutedClass}>{label}</span>
              <span className={`whitespace-nowrap ${valueClass}`}>{value}</span>
            </div>
          );

          return (
            <div
              key={regime}
              className={`rounded-xl shadow-lg p-4 space-y-3 ${
                isBest
                  ? 'bg-gradient-to-br from-green-700 to-emerald-800 text-white'
                  : darkMode
                    ? 'bg-gray-800'
                    : 'bg-white'
              }`}
            >
              <h3 className="text-center text-lg font-bold">{comparisonColumns[index].label}</h3>

              <div
                className={`text-center py-4 border-y ${isBest ? 'border-green-400' : darkMode ? 'border-gray-700' : 'border-gray-200'}`}
              >
                <p className="text-3xl font-bold">{formatUsd(result.netUsd)}</p>
                <p className={`text-sm ${mutedClass}`}>{formatUyu(result.netUyu)}</p>
                {isBest && (
                  <span className="inline-block mt-2 px-3 py-1 bg-white text-green-800 text-xs font-bold rounded-full">
                    MAYOR NETO
                  </span>
                )}
              </div>

              <div className="text-center">
                <span className="text-xs">Neto sobre el bruto:</span>{' '}
                <span className="text-lg font-bold">{takeHomePct}</span>
              </div>

              <div className="space-y-1 text-sm">
                {getTaxLines(result).map(({ label, amount }) =>
                  row(label, amount > 0 ? `-${formatUyu(amount)}` : formatUyu(0)),
                )}
                {services > 0 && row('Gastos mensuales', `-${formatUyu(services)}`)}
                {result.vat > 0 &&
                  row(
                    `IVA (${formatPercent(VAT_RATE)}): se suma en la factura`,
                    `+${formatUyu(result.vat)}`,
                    mutedClass,
                  )}
                {result.escribanaOneOff > 0 &&
                  row('Pago único: escribana', formatUyu(result.escribanaOneOff), mutedClass)}
              </div>

              {result.netUyu === 0 && result.incomeUyu > 0 && (
                <p className="text-xs">Los aportes, impuestos y gastos superan lo facturado.</p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-2">
        <p className="text-sm font-medium">Las cifras de SAS y Caja son estimaciones a confirmar con un contador.</p>
        <EstimateNotices regimes={regimeKeys} />
      </div>

      <div
        className={`mt-8 p-6 rounded-xl border ${darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white border-gray-200'}`}
      >
        <StructureComparisonTable
          rows={comparisonTableRows}
          columns={comparisonColumns}
          darkMode={darkMode}
          title="Comparación Cualitativa"
        />
      </div>

      <p className={`text-xs text-center mt-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        * Basado en los mismos ingresos brutos. El pago único no está incluido en el neto mensual.
      </p>
    </div>
  );
}
