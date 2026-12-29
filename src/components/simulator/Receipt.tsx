import type { Ref } from 'react';
import SunOfMay from '../ui/SunOfMay';
import { buildReceipt } from './buildReceipt';
import { LEAD_LABEL } from './simulate';
import type { Currency, Mode } from '../../hooks/useSimulationForm';
import { TAX_YEAR } from '../../data/taxParameters';
import type { TaxCalculationResult, TaxRegime } from '../../utils/taxCalculator';
import { formatMoney, formatShare } from '../../utils/format';

const REGIME_NAMES: Record<TaxRegime, string> = {
  unipersonal: 'Unipersonal',
  'sas-sin-caja': 'SAS sin Caja',
  'sas-con-caja': 'SAS con Caja',
};

interface ReceiptProps {
  ref: Ref<HTMLElement>;
  result: TaxCalculationResult;
  mode: Mode;
  regime: TaxRegime;
  currency: Currency;
  rate: number;
}

export default function Receipt({ ref, result, mode, regime, currency, rate }: ReceiptProps) {
  const receipt = buildReceipt(result, currency, rate);
  const money = (amount: number) => formatMoney(amount, currency);
  const leadUyu = mode === 'normal' ? result.netUyu : result.incomeUyu;
  const lead = (shownIn: Currency) => formatMoney(Math.round(shownIn === 'USD' ? leadUyu / rate : leadUyu), shownIn);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="receipt-title"
      className="mx-auto max-w-[560px] scroll-mt-4 outline-none drop-shadow-xl"
    >
      <div className="relative bg-paper text-ink [clip-path:polygon(0_0,calc(100%-64px)_0,100%_64px,100%_100%,0_100%)]">
        <span
          aria-hidden="true"
          className="absolute top-0 right-0 z-10 size-16 bg-linear-to-br from-primary-600 to-primary-700 [clip-path:polygon(0_0,100%_100%,0_100%)] dark:from-primary-200 dark:to-primary-400"
        />
        <div className="relative bg-linear-to-br from-primary-300 to-primary-200 pt-6 pr-32 pb-11 pl-5 text-primary-900 [clip-path:polygon(0_0,100%_0,100%_calc(100%-26px),0_100%)] sm:pr-44 sm:pl-9 dark:from-primary-700 dark:to-primary-800 dark:text-white">
          <SunOfMay className="absolute -top-1 right-2 size-30 opacity-70 sm:-top-5 sm:right-11 sm:size-44" />
          <h2 id="receipt-title" className="relative font-round text-[22px] font-bold sm:text-2xl">
            Tu recibo del mes
          </h2>
          <p className="relative">{REGIME_NAMES[regime]}</p>
        </div>

        <div className="px-5 pt-3 sm:px-9">
          <p className="flex justify-between gap-4 border-b border-line py-2.5 font-bold">
            <span>Facturás</span>
            <b className="whitespace-nowrap tabular-nums">{money(receipt.gross)}</b>
          </p>
          <ul>
            {receipt.lines.map(({ label, amount }) => (
              <li key={label} className="flex justify-between gap-4 border-b border-line py-2.5">
                <span>{label}</span>
                <b className="font-medium whitespace-nowrap tabular-nums">
                  {amount > 0 && '−'}
                  {money(amount)}
                </b>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-4 py-2.5 font-bold">
            <span>
              Te queda <small className="font-medium text-muted">el {formatShare(receipt.netShare)}</small>
            </span>
            <b className="whitespace-nowrap tabular-nums">{money(receipt.net)}</b>
          </p>
        </div>

        <div className="mx-5 border-y-2 border-dashed border-key py-4 text-center sm:mx-9">
          <p className="font-round text-lg font-semibold">{LEAD_LABEL[mode]}</p>
          <p className="font-round text-[clamp(40px,12vw,76px)] leading-none font-extrabold tracking-tight text-key tabular-nums">
            {lead(currency)}
          </p>
          <p className="mt-2 text-lg text-muted">o {lead(currency === 'USD' ? 'UYU' : 'USD')}</p>
        </div>

        <div className="px-5 pt-1 pb-6 text-center text-sm sm:px-9">
          {receipt.exceeded && mode === 'normal' && (
            <p className="pt-3">Con este ingreso, los aportes y gastos superan lo que facturás.</p>
          )}
          {receipt.vat > 0 && (
            <p className="pt-3">En la factura sumale {money(receipt.vat)} de IVA: lo cobrás y se lo pasás a la DGI.</p>
          )}
          {receipt.oneOff > 0 && <p className="pt-3">Aparte, la escribana: {money(receipt.oneOff)}, una sola vez.</p>}
          <p className="pt-4 text-muted">Valores de {TAX_YEAR}. No es un comprobante oficial.</p>
        </div>
      </div>
    </section>
  );
}
