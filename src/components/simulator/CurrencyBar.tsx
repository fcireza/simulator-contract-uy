import { useId } from 'react';
import Tooltip from '../ui/Tooltip';
import type { Currency, SimulationForm } from '../../hooks/useSimulationForm';

const CURRENCIES: [Currency, symbol: string, name: string][] = [
  ['USD', 'US$', 'dólares'],
  ['UYU', '$', 'pesos'],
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
    <div className="mt-4 flex items-start gap-x-1.5 md:flex-wrap md:items-center md:justify-center md:gap-x-6 md:gap-y-2">
      <fieldset className="flex shrink-0 rounded-full bg-surface p-0.5 md:p-1">
        <legend className="sr-only">Ver los montos en</legend>
        {CURRENCIES.map(([value, symbol, name]) => (
          <label key={value} className="relative">
            <input
              type="radio"
              name={`${id}-currency`}
              checked={currency.value === value}
              onChange={() => currency.set(value)}
              className="peer sr-only"
            />
            <span className="flex min-h-11 cursor-pointer items-center min-w-11 justify-center rounded-full px-2 font-round whitespace-nowrap md:px-4 peer-checked:bg-key peer-checked:font-semibold peer-checked:text-on-key peer-focus-visible:outline-3 peer-focus-visible:outline-ink">
              <span>
                {symbol} <span className="max-md:sr-only">{name}</span>
              </span>
            </span>
          </label>
        ))}
      </fieldset>

      <div className="relative flex min-h-12 min-w-0 flex-1 flex-wrap items-center gap-x-1 md:flex-none md:justify-center md:gap-x-2">
        <label
          htmlFor={`${id}-rate`}
          className="text-sm font-semibold whitespace-nowrap text-muted md:text-base dark:text-ink"
        >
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
          className="min-h-11 w-16 max-w-24 grow rounded-none border-2 border-edge bg-surface px-1.5 md:w-24 md:grow-0 md:px-3 font-bold tabular-nums focus-visible:outline-3 focus-visible:outline-ink aria-invalid:border-down"
        />
        <small
          className={`text-sm text-muted ${rate.error && !rate.edited ? 'max-md:order-1 max-md:w-full' : 'max-md:sr-only'}`}
        >
          {rateStatus(rate)}
        </small>
        <span className="-mx-1.5 inline-flex md:mx-0">
          <Tooltip label="De dónde sale la cotización" content={RATE_SOURCE}>
            <span
              aria-hidden="true"
              className="grid size-6 place-items-center rounded-full border-2 border-edge text-sm font-bold"
            >
              ?
            </span>
          </Tooltip>
        </span>
        {rate.edited && (
          <button
            type="button"
            onClick={rate.restore}
            className="min-h-11 cursor-pointer text-sm text-muted underline max-md:order-1 underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
          >
            volver a {rate.today}
          </button>
        )}
      </div>
    </div>
  );
}
