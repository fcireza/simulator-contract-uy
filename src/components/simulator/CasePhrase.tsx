import { useId } from 'react';
import CurrencyBar from './CurrencyBar';
import MoreDetails from './MoreDetails';
import { PhraseInput, PhraseSelect } from './PhraseFields';
import {
  type FamilyForm,
  type FieldName,
  type FormErrors,
  type Mode,
  type SimulationForm,
} from '../../hooks/useSimulationForm';
import type { TaxRegime } from '../../utils/taxCalculator';
import { amountIn } from '../../utils/convertCurrency';

const TEXT = {
  es: {
    children: (count: string) => (count === '0' ? 'sin hijos' : count === '1' ? 'con 1 hijo' : `con ${count} hijos`),
    form: 'Contanos tu caso',
    modeLabel: 'Qué sabés',
    modes: [
      ['normal', 'Facturo'],
      ['reverse', 'Quiero cobrar'],
    ],
    amount: 'Monto por mes',
    perMonthWith: 'por mes con',
    regimeLabel: 'Régimen',
    regimes: [
      ['unipersonal', 'una unipersonal'],
      ['sas-sin-caja', 'una SAS sin Caja'],
      ['sas-con-caja', 'una SAS con Caja'],
    ],
    live: 'Vivo',
    childrenLabel: 'Hijos a cargo',
    and: 'y',
    spouseLabel: 'Cónyuge',
    spouse: [
      ['no', 'sin cónyuge a cargo'],
      ['yes', 'con cónyuge a cargo'],
    ],
    accountantLabel: 'Contador',
    accountantOptions: [
      ['no', 'No pago'],
      ['yes', 'Pago'],
    ],
    accountant: 'contador',
    accountantCost: 'Costo mensual del contador, en pesos',
    perMonth: 'por mes',
  },
  en: {
    children: (count: string) =>
      count === '0' ? 'with no children' : count === '1' ? 'with 1 child' : `with ${count} children`,
    form: 'Tell us your case',
    modeLabel: 'What you know',
    modes: [
      ['normal', 'I invoice'],
      ['reverse', 'I want to take home'],
    ],
    amount: 'Amount per month',
    perMonthWith: 'a month as',
    regimeLabel: 'Regime',
    regimes: [
      ['unipersonal', 'a Unipersonal'],
      ['sas-sin-caja', 'an SAS without Caja'],
      ['sas-con-caja', 'an SAS with Caja'],
    ],
    live: 'I live',
    childrenLabel: 'Dependent children',
    and: 'and',
    spouseLabel: 'Spouse',
    spouse: [
      ['no', 'with no dependent spouse'],
      ['yes', 'with a dependent spouse'],
    ],
    accountantLabel: 'Accountant',
    accountantOptions: [
      ['no', 'I don’t pay'],
      ['yes', 'I pay'],
    ],
    accountant: 'an accountant',
    accountantCost: 'Monthly accountant cost, in pesos',
    perMonth: 'a month',
  },
} satisfies Record<
  string,
  {
    modes: [Mode, string][];
    regimes: [TaxRegime, string][];
    spouse: ['yes' | 'no', string][];
    accountantOptions: ['yes' | 'no', string][];
  } & Record<string, unknown>
>;

interface CasePhraseProps {
  form: SimulationForm;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  errors: FormErrors;
}

/** The data of a simulation as sentences to complete */
export default function CasePhrase({ form, mode, onModeChange, errors }: CasePhraseProps) {
  const id = useId();
  const amount = mode === 'normal' ? form.income : form.target;
  const currency = form.currency.value;
  const shown = amountIn(amount.value, currency, form.rate.value, form.locale);
  const text = TEXT[form.locale];
  const messages: FormErrors = { ...errors, amount: errors.amount ?? shown.error };
  const errorId = (name: FieldName) => (messages[name] ? `${id}-${name}` : undefined);

  const family = form.family.value;
  const updateFamily = (change: Partial<FamilyForm>) => form.family.set({ ...family, ...change });
  const children = String(family.childrenCount).trim() || '0';
  const childrenCounts = [...new Set([...Array.from({ length: 9 }, (_, i) => String(i)), children])];

  return (
    <form
      noValidate
      aria-label={text.form}
      onSubmit={(e) => e.preventDefault()}
      className="mx-auto max-w-[1000px] pt-4 pb-6 text-left sm:pt-8 sm:text-center"
    >
      <p className="font-round text-[clamp(16.25px,2.67vw,28.6px)] leading-[2.05] font-semibold tracking-tight text-muted sm:leading-[1.75] dark:text-ink">
        <PhraseSelect
          label={text.modeLabel}
          value={mode}
          options={text.modes as [Mode, string][]}
          onChange={onModeChange}
        />{' '}
        <span className="whitespace-nowrap">
          {currency === 'USD' ? 'US$' : '$'}{' '}
          <PhraseInput
            label={text.amount}
            value={shown.text}
            onChange={(text) => amount.set({ text, currency })}
            errorId={errorId('amount')}
          />
        </span>{' '}
        {text.perMonthWith}{' '}
        <span className="whitespace-nowrap">
          <PhraseSelect
            label={text.regimeLabel}
            value={form.regime.value}
            options={text.regimes as [TaxRegime, string][]}
            onChange={form.regime.set}
          />
          .
        </span>{' '}
        {form.regime.value !== 'sas-con-caja' && (
          <>
            {text.live}{' '}
            <PhraseSelect
              label={text.childrenLabel}
              value={children}
              options={childrenCounts.map((count) => [count, text.children(count)] as const)}
              onChange={(count) => updateFamily({ childrenCount: Number(count) })}
              errorId={errorId('childrenCount')}
            />{' '}
            {text.and}{' '}
            <span className="whitespace-nowrap">
              <PhraseSelect
                label={text.spouseLabel}
                value={family.hasSpouse ? 'yes' : 'no'}
                options={text.spouse as ['yes' | 'no', string][]}
                onChange={(value) => updateFamily({ hasSpouse: value === 'yes' })}
              />
              .
            </span>{' '}
          </>
        )}
        <PhraseSelect
          label={text.accountantLabel}
          value={form.useAccountant.value ? 'yes' : 'no'}
          options={text.accountantOptions as ['yes' | 'no', string][]}
          onChange={(value) => form.useAccountant.set(value === 'yes')}
        />{' '}
        {text.accountant}
        {form.useAccountant.value && (
          <>
            :{' '}
            <span className="whitespace-nowrap">
              ${' '}
              <PhraseInput
                label={text.accountantCost}
                value={form.accountantCost.value}
                onChange={form.accountantCost.set}
                errorId={errorId('accountantCost')}
              />
            </span>{' '}
            {text.perMonth}
          </>
        )}
        .
      </p>

      <MoreDetails form={form} errorId={errorId} />
      <CurrencyBar form={form} errorId={errorId('rate')} />

      {Object.entries(messages).map(
        ([name, message]) =>
          message && (
            <p key={name} id={`${id}-${name}`} role="alert" className="mt-3 font-semibold text-down">
              {message}
            </p>
          ),
      )}
    </form>
  );
}
