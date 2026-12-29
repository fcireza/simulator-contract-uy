import { useId } from 'react';
import Tooltip from '../ui/Tooltip';
import type { Currency, SimulationForm } from '../../hooks/useSimulationForm';

const CURRENCIES: [Currency, string][] = [
  ['USD', 'US$ dólares'],
  ['UYU', '$ pesos'],
];

const RATE_SOURCE =
  'Es la cotización de referencia de ExchangeRate-API. Se actualiza una vez por día y la traemos cada vez que abrís la página. Si usás otra, escribila.';

function rateStatus({ edited, loading, error, today }: SimulationForm['rate']) {
  if (edited) return null;
  if (loading) return `buscando la de hoy, por ahora ${today} por defecto`;
  if (error) return `No se pudo obtener la cotización: usamos ${today} por defecto.`;
  return 'cotización de hoy';
}

/** The currency the amounts are seen in, and the exchange rate */
export default function CurrencyBar({ form, errorId }: { form: SimulationForm; errorId?: string }) {
  const id = useId();
  const { rate, currency } = form;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 sm:justify-center">
      <fieldset className="flex w-full min-w-0 rounded-full bg-surface p-1 sm:w-auto">
        <legend className="sr-only">Ver los montos en</legend>
        {CURRENCIES.map(([value, text]) => (
          <label key={value} className="flex-1">
            <input
              type="radio"
              name={`${id}-currency`}
              checked={currency.value === value}
              onChange={() => currency.set(value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 font-round whitespace-nowrap peer-checked:bg-key peer-checked:font-semibold peer-checked:text-on-key peer-focus-visible:outline-3 peer-focus-visible:outline-ink">
              {text}
            </span>
          </label>
        ))}
      </fieldset>

      <div className="relative flex min-h-11 max-w-full flex-wrap items-center gap-x-2 sm:justify-center">
        <label htmlFor={`${id}-rate`} className="font-semibold text-muted dark:text-ink">
          1 dólar = $
        </label>
        <input
          id={`${id}-rate`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={errorId ? true : undefined}
          aria-describedby={errorId}
          value={rate.value}
          onChange={(e) => rate.set(e.target.value)}
          className="min-h-11 w-24 rounded-none border-2 border-edge bg-surface px-3 font-bold tabular-nums focus-visible:outline-3 focus-visible:outline-ink aria-invalid:border-down"
        />
        <small className="text-sm text-muted">{rateStatus(rate)}</small>
        <Tooltip label="De dónde sale la cotización" content={RATE_SOURCE}>
          <span
            aria-hidden="true"
            className="grid size-6 place-items-center rounded-full border-2 border-edge text-sm font-bold"
          >
            ?
          </span>
        </Tooltip>
        {rate.edited && (
          <button
            type="button"
            onClick={rate.restore}
            className="min-h-11 cursor-pointer text-sm text-muted underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
          >
            volver a {rate.today}
          </button>
        )}
      </div>
    </div>
  );
}
