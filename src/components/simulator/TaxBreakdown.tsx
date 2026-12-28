import { DEFAULT_BPC_2026 } from '../../utils/taxCalculator';
import { VAT_RATE } from '../../data/taxParameters';
import { formatPercent, formatUyu } from '../../utils/format';
import { getTaxLines, type TaxBreakdownData } from './taxLines';
import TaxLineItem from './TaxLineItem';
import AccordionLine from './AccordionLine';
import FamilySurchargeDetail from './FamilySurchargeDetail';
import IrpfDeductionDetail from './IrpfDeductionDetail';
import ServicesBreakdown from './ServicesBreakdown';

interface TaxBreakdownProps {
  data: TaxBreakdownData;
  grossIncome: number;
  exchangeRate: number;
  darkMode: boolean;
  bpc?: number;
  currency?: 'USD' | 'UYU';
}

export default function TaxBreakdown({
  data,
  grossIncome,
  exchangeRate,
  darkMode,
  bpc,
  currency = 'USD',
}: TaxBreakdownProps) {
  const rowClass = `flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`;

  return (
    <div className="space-y-3">
      <h4 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'}`}>
        Desglose de Impuestos ({currency})
      </h4>

      <TaxLineItem label="Ingreso Bruto (UYU)" value={grossIncome} darkMode={darkMode} />

      {getTaxLines(data).map(({ id, label, amount }) =>
        id === 'irpf' ? (
          <AccordionLine key={id} label={label} value={amount} darkMode={darkMode}>
            <IrpfDeductionDetail data={data} darkMode={darkMode} />
          </AccordionLine>
        ) : (
          <div key={id}>
            <TaxLineItem label={label} value={amount} darkMode={darkMode} sign="-" />
            {id === 'fonasa' && data.familyDetail && (
              <div className="ml-5 py-1 space-y-1 border-l-2 border-gray-300 dark:border-gray-600 pl-3">
                <FamilySurchargeDetail familyDetail={data.familyDetail} darkMode={darkMode} />
              </div>
            )}
          </div>
        ),
      )}

      <ServicesBreakdown
        accountantCost={data.accountantCost}
        facturacionCost={data.facturacionCost}
        darkMode={darkMode}
      />

      {(data.vat ?? 0) > 0 && (
        <TaxLineItem
          label={`IVA (${formatPercent(VAT_RATE)}): se suma en la factura`}
          value={data.vat!}
          darkMode={darkMode}
          sign="+"
          note="Lo paga tu cliente: no se descuenta de tu neto."
        />
      )}

      {(data.escribanaOneOff ?? 0) > 0 && (
        <TaxLineItem
          label="Pago único: escribana"
          value={data.escribanaOneOff!}
          darkMode={darkMode}
          note="No se descuenta del neto mensual."
        />
      )}

      <div className={`${rowClass} font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
        <span>Tipo de Cambio Aplicado</span>
        <span>${exchangeRate.toFixed(2)} UYU/USD</span>
      </div>

      <div className={rowClass}>
        <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
          BPC (Base de Prestaciones y Contribuciones)
        </span>
        <span className={darkMode ? 'text-white' : 'text-gray-800'}>{formatUyu(bpc ?? DEFAULT_BPC_2026)}</span>
      </div>
    </div>
  );
}
