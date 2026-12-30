import { useId, useState } from 'react';
import { simulate } from './simulate';
import {
  buildRequest,
  MAX_CHILDREN,
  type Currency,
  type Field,
  type Mode,
  type SimulationForm,
} from '../../hooks/useSimulationForm';
import { TAX_YEAR } from '../../data/taxParameters';
import { useLocale } from '../../routing/router';
import type { TaxRegime } from '../../utils/taxCalculator';
import { formatMoney, formatNumber } from '../../utils/format';
import { parseNumber } from '../../utils/parseNumber';

const TEXT = {
  es: {
    regimes: [
      ['unipersonal', '¿Y si fuera Unipersonal?'],
      ['sas-sin-caja', '¿Y si fuera SAS sin Caja?'],
      ['sas-con-caja', '¿Y si fuera SAS con Caja?'],
    ],
    billMore: '¿Y si facturo un 20% más?',
    wantMore: '¿Y si quiero un 20% más?',
    child: '¿Y si tengo un hijo más?',
    noAccountant: '¿Y si no pago contador?',
    accountant: '¿Y si pago un contador?',
    title: 'Probá otros caminos',
    same: 'queda igual',
    difference: (amount: string, more: boolean) => `${amount} ${more ? 'más' : 'menos'}`,
    less: 'Ver menos',
    more: 'Ver más',
    note: `Es una estimación con valores de ${TAX_YEAR}. Las cifras de SAS y Caja son aproximadas y la categoría de BPS arranca en la mínima: confirmalo con un contador.`,
  },
  en: {
    regimes: [
      ['unipersonal', 'What if it were a Unipersonal?'],
      ['sas-sin-caja', 'What if it were an SAS without Caja?'],
      ['sas-con-caja', 'What if it were an SAS with Caja?'],
    ],
    billMore: 'What if I invoice 20% more?',
    wantMore: 'What if I want 20% more?',
    child: 'What if I have one more child?',
    noAccountant: 'What if I don’t pay an accountant?',
    accountant: 'What if I pay an accountant?',
    title: 'Try other paths',
    same: 'stays the same',
    difference: (amount: string, more: boolean) => `${amount} ${more ? 'more' : 'less'}`,
    less: 'Show less',
    more: 'Show more',
    note: `An estimate with ${TAX_YEAR} values. The SAS and Caja figures are approximate and the BPS category starts at the minimum: confirm it with an accountant.`,
  },
} satisfies Record<string, { regimes: [TaxRegime, string][] } & Record<string, unknown>>;

/** One field of the form with another value: previewed on a copy, applied on the form */
function path<K extends 'regime' | 'income' | 'target' | 'family' | 'useAccountant'>(
  question: string,
  form: SimulationForm,
  name: K,
  value: SimulationForm[K]['value'],
) {
  const field = form[name] as Field<typeof value>;
  return {
    question,
    preview: { ...form, [name]: { ...field, value } } as SimulationForm,
    apply: () => field.set(value),
  };
}

function listPaths(form: SimulationForm, mode: Mode) {
  const regime = form.regime.value;
  const text = TEXT[form.locale];
  const amountName = mode === 'normal' ? 'income' : 'target';
  const amount = form[amountName].value;
  const typed = parseNumber(amount.text) ?? 0;
  const family = form.family.value;
  const children = Number(family.childrenCount);
  const hasAccountant = form.useAccountant.value;

  return [
    ...(text.regimes as [TaxRegime, string][])
      .filter(([other]) => other !== regime)
      .map(([other, question]) => path(question, form, 'regime', other)),
    path(mode === 'normal' ? text.billMore : text.wantMore, form, amountName, {
      text: formatNumber(Math.round(typed * 120) / 100, form.locale),
      currency: amount.currency,
    }),
    ...(regime !== 'sas-con-caja' && children < MAX_CHILDREN
      ? [path(text.child, form, 'family', { ...family, childrenCount: children + 1 })]
      : []),
    path(hasAccountant ? text.noAccountant : text.accountant, form, 'useAccountant', !hasAccountant),
  ];
}

/** On phones only: the first card and half of the second one, fading out */
const COLLAPSED =
  'max-sm:[&>li:nth-child(n+3)]:hidden max-sm:[&>li:nth-child(2)]:max-h-12 max-sm:[&>li:nth-child(2)]:overflow-clip max-sm:[&>li:nth-child(2)]:mask-b-from-20%';

interface OtherPathsProps {
  form: SimulationForm;
  mode: Mode;
  currentYear: number;
  currency: Currency;
  rate: number;
  leadUyu: number;
  onApply: () => void;
}

export default function OtherPaths({ form, mode, currentYear, currency, rate, leadUyu, onApply }: OtherPathsProps) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();
  const locale = useLocale();
  const text = TEXT[locale];
  const shown = (uyu: number) => Math.round(currency === 'USD' ? uyu / rate : uyu);

  return (
    <section aria-labelledby="other-paths-title" className="mt-8 text-center">
      <h2 id="other-paths-title" className="mb-4 font-round text-2xl font-bold">
        {text.title}
      </h2>
      <ul
        id={listId}
        className={`grid gap-3 text-left sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] ${expanded ? '' : COLLAPSED}`}
      >
        {listPaths(form, mode).map(({ question, preview, apply }) => {
          const other = simulate(buildRequest(preview, mode, currentYear), mode);
          if (!other) return null;
          const lead = shown(other.leadUyu);
          const difference = lead - shown(leadUyu);
          // Billing less is what is good when the net is the fixed number
          const better = mode === 'normal' ? difference >= 0 : difference <= 0;

          return (
            <li key={question}>
              <button
                type="button"
                onClick={() => {
                  apply();
                  onApply();
                }}
                className="grid size-full min-h-11 cursor-pointer grid-cols-[1fr_auto] content-start items-baseline gap-1 rounded-3xl border-2 border-line px-5 py-4 text-left transition hover:border-key focus-visible:outline-3 focus-visible:outline-ink motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none sm:grid-cols-1"
              >
                <span>{question}</span>
                <b className="text-right font-round text-xl tabular-nums sm:text-left sm:text-2xl">
                  {formatMoney(lead, currency, locale)}
                </b>
                <small
                  className={`col-start-2 text-right text-[15px] sm:col-start-1 sm:text-left ${better ? 'text-up' : 'text-down'}`}
                >
                  {difference === 0
                    ? text.same
                    : text.difference(formatMoney(Math.abs(difference), currency, locale), difference > 0)}
                </small>
              </button>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded(!expanded)}
        className="mt-3 min-h-11 cursor-pointer rounded-full border-2 border-edge px-6 font-round font-semibold hover:border-key focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink sm:hidden"
      >
        {expanded ? text.less : text.more}
      </button>
      <p className="mx-auto mt-7 max-w-[62ch] text-[15px] text-balance text-muted">{text.note}</p>
    </section>
  );
}
