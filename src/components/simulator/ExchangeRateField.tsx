import TextField from '../ui/TextField';
import Tooltip from '../ui/Tooltip';
import { DEFAULT_EXCHANGE_RATE, type SimulationForm } from '../../hooks/useSimulationForm';

interface ExchangeRateFieldProps {
  rate: SimulationForm['rate'];
  error?: string;
}

export default function ExchangeRateField({ rate, error }: ExchangeRateFieldProps) {
  const usingDefault = !rate.edited && (rate.loading || rate.error !== null);
  const source = rate.error
    ? `${rate.error} Podés editar el valor.`
    : rate.edited
      ? 'Valor ingresado por vos.'
      : rate.loading
        ? 'Buscando la cotización en exchangerate-api.com. Podés editar el valor.'
        : 'Valor obtenido de exchangerate-api.com. Editable manualmente.';

  return (
    <TextField
      label="Tipo de Cambio (UYU/USD)"
      value={rate.value}
      onChange={rate.set}
      inputMode="decimal"
      placeholder={String(DEFAULT_EXCHANGE_RATE)}
      error={error}
      aside={
        <Tooltip label="Información sobre el tipo de cambio" content={source}>
          <svg aria-hidden="true" fill="none" stroke="currentColor" className="w-4 h-4 text-accent" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </Tooltip>
      }
      hint={
        usingDefault && (
          <p className="mt-1 text-xs text-yellow-600">
            {rate.loading ? 'Cargando cotización.' : rate.error} Usando el valor por defecto (
            {DEFAULT_EXCHANGE_RATE.toLocaleString('es-UY')}).
          </p>
        )
      }
    />
  );
}
