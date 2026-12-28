import AccordionLine from './AccordionLine';
import { formatUyu } from '../../utils/format';

interface ServicesBreakdownProps {
  accountantCost?: number;
  facturacionCost?: number;
  darkMode: boolean;
}

export default function ServicesBreakdown({
  accountantCost = 0,
  facturacionCost = 0,
  darkMode,
}: ServicesBreakdownProps) {
  const total = accountantCost + facturacionCost;
  if (total <= 0) return null;

  const rows = [
    { label: '• Contador', value: accountantCost },
    { label: '• Facturación', value: facturacionCost },
  ].filter((row) => row.value > 0);

  return (
    <AccordionLine label="Gastos mensuales" value={total} darkMode={darkMode}>
      {rows.map(({ label, value }) => (
        <div key={label} className={`flex justify-between text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          <span>{label}</span>
          <span className="text-red-700 dark:text-red-300">-{formatUyu(value)}</span>
        </div>
      ))}
    </AccordionLine>
  );
}
