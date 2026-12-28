import { formatUyu } from '../../utils/format';

interface TaxLineItemProps {
  label: string;
  value: number;
  darkMode: boolean;
  /** Sign shown before the amount */
  sign?: '-' | '+' | '';
  note?: string;
}

export default function TaxLineItem({ label, value, darkMode, sign = '', note }: TaxLineItemProps) {
  return (
    <div data-line className={`py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
      <div className="flex justify-between items-center gap-2">
        <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{label}</span>
        <span className={`font-medium ${sign === '-' && value > 0 ? 'text-red-700 dark:text-red-300' : ''}`}>
          {value > 0 ? sign : ''}
          {formatUyu(value)}
        </span>
      </div>
      {note && <p className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{note}</p>}
    </div>
  );
}
