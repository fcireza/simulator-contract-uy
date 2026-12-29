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
import { amountIn } from '../../utils/convertCurrency';

const childrenText = (count: string) =>
  count === '0' ? 'sin hijos' : count === '1' ? 'con 1 hijo' : `con ${count} hijos`;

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
  const shown = amountIn(amount.value, currency, form.rate.value);
  const messages: FormErrors = { ...errors, amount: errors.amount ?? shown.error };
  const errorId = (name: FieldName) => (messages[name] ? `${id}-${name}` : undefined);

  const family = form.family.value;
  const updateFamily = (change: Partial<FamilyForm>) => form.family.set({ ...family, ...change });
  const children = String(family.childrenCount).trim() || '0';
  const childrenCounts = [...new Set([...Array.from({ length: 9 }, (_, i) => String(i)), children])];

  return (
    <form
      noValidate
      aria-label="Contanos tu caso"
      onSubmit={(e) => e.preventDefault()}
      className="mx-auto max-w-[1000px] pt-4 pb-6 text-left sm:pt-8 sm:text-center"
    >
      <p className="font-round text-[clamp(16.25px,2.67vw,28.6px)] leading-[2.05] font-semibold tracking-tight text-muted sm:leading-[1.75] dark:text-ink">
        <PhraseSelect
          label="Qué sabés"
          value={mode}
          options={[
            ['normal', 'Facturo'],
            ['reverse', 'Quiero cobrar'],
          ]}
          onChange={onModeChange}
        />{' '}
        <span className="whitespace-nowrap">
          {currency === 'USD' ? 'US$' : '$'}{' '}
          <PhraseInput
            label="Monto por mes"
            value={shown.text}
            onChange={(text) => amount.set({ text, currency })}
            errorId={errorId('amount')}
          />
        </span>{' '}
        por mes con{' '}
        <span className="whitespace-nowrap">
          <PhraseSelect
            label="Régimen"
            value={form.regime.value}
            options={[
              ['unipersonal', 'una unipersonal'],
              ['sas-sin-caja', 'una SAS sin Caja'],
              ['sas-con-caja', 'una SAS con Caja'],
            ]}
            onChange={form.regime.set}
          />
          .
        </span>{' '}
        {form.regime.value !== 'sas-con-caja' && (
          <>
            Vivo{' '}
            <PhraseSelect
              label="Hijos a cargo"
              value={children}
              options={childrenCounts.map((count) => [count, childrenText(count)] as const)}
              onChange={(count) => updateFamily({ childrenCount: Number(count) })}
              errorId={errorId('childrenCount')}
            />{' '}
            y{' '}
            <span className="whitespace-nowrap">
              <PhraseSelect
                label="Cónyuge"
                value={family.hasSpouse ? 'yes' : 'no'}
                options={[
                  ['no', 'sin cónyuge a cargo'],
                  ['yes', 'con cónyuge a cargo'],
                ]}
                onChange={(value) => updateFamily({ hasSpouse: value === 'yes' })}
              />
              .
            </span>{' '}
          </>
        )}
        <PhraseSelect
          label="Contador"
          value={form.useAccountant.value ? 'yes' : 'no'}
          options={[
            ['no', 'No pago'],
            ['yes', 'Pago'],
          ]}
          onChange={(value) => form.useAccountant.set(value === 'yes')}
        />{' '}
        contador
        {form.useAccountant.value && (
          <>
            :{' '}
            <span className="whitespace-nowrap">
              ${' '}
              <PhraseInput
                label="Costo mensual del contador, en pesos"
                value={form.accountantCost.value}
                onChange={form.accountantCost.set}
                errorId={errorId('accountantCost')}
              />
            </span>{' '}
            por mes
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
