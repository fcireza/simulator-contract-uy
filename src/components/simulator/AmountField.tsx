import TextField from '../ui/TextField';
import { convertCurrency } from '../../utils/convertCurrency';
import { parseNumber, parseRate } from '../../utils/parseNumber';
import type { Amount, Currency } from '../../hooks/useSimulationForm';

interface AmountFieldProps {
  label: string;
  amount: Amount;
  onChange: (amount: Amount) => void;
  currency: Currency;
  rate: string;
  placeholders: Record<Currency, string>;
  error?: string;
}

/** Shows the typed amount, or its conversion when the active currency differs from the one it was typed in */
export default function AmountField({
  label,
  amount,
  onChange,
  currency,
  rate,
  placeholders,
  error,
}: AmountFieldProps) {
  const rateValue = parseRate(rate) ?? 0;
  const typed = parseNumber(amount.text);
  const converted =
    amount.currency !== currency && typed !== null
      ? convertCurrency(typed, rateValue, currency === 'UYU' ? 'toUYU' : 'toUSD')
      : NaN;
  const conversionError =
    rateValue <= 0 && (currency === 'UYU' || amount.currency !== currency)
      ? `No se puede convertir a ${currency}: tipo de cambio inválido`
      : undefined;

  return (
    <TextField
      label={`${label} (${currency})`}
      value={Number.isNaN(converted) ? amount.text : String(converted)}
      onChange={(text) => onChange({ text, currency })}
      placeholder={placeholders[currency]}
      error={error ?? conversionError}
    />
  );
}
