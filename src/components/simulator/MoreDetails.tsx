import { useState, type ReactNode } from 'react';
import { PhraseInput, PhraseSelect } from './PhraseFields';
import type { FamilyForm, FieldName, SimulationForm } from '../../hooks/useSimulationForm';
import {
  BFC_CATEGORIES,
  CAJA_NOTIONAL_SALARIES,
  DEFAULT_CAJA_CATEGORY,
  SAS_MIN_BFC,
  UNIPERSONAL_MIN_BFC,
} from '../../data/taxParameters';
import { calculateNet, DEFAULT_BPC_2026, type CareerDuration, type TaxRegime } from '../../utils/taxCalculator';
import { formatMoney, formatNumber } from '../../utils/format';
import { parseNumber } from '../../utils/parseNumber';

/** Fields inside the details that can be invalid */
const FIELDS: FieldName[] = ['bpc', 'escribanaCost', 'facturacionCost', 'disabledChildrenCount', 'graduationYear'];

/** The engine's own monthly BPS retirement and FRL for a category */
const bpsAmount = (regime: TaxRegime, bpsCategoryBfc: number) =>
  calculateNet({
    incomeUsd: 1,
    exchangeRate: 1,
    clientType: 'exterior',
    regime,
    bpsCategoryBfc,
    useAccountant: false,
    useEscribana: false,
    useFacturacion: false,
  }).bpsAmount!;

const yesNo = ([no, yes]: string[]) =>
  [
    ['no', no],
    ['yes', yes],
  ] as const;

const TEXT = {
  es: {
    summary: 'Más detalles',
    expenses: 'Gastos y clientes',
    invoicingLabel: 'Facturación electrónica',
    pay: ['No pago', 'Pago'],
    invoicing: 'facturación electrónica',
    invoicingCost: 'Costo mensual de facturación, en pesos',
    perMonth: 'por mes',
    myClients: 'Mis clientes son',
    clientsLabel: 'Clientes',
    clients: [
      ['exterior', 'del exterior'],
      ['local', 'de Uruguay'],
    ],
    company: 'La SAS',
    notaryLabel: 'Escribana',
    need: ['No necesito', 'Necesito'],
    notary: 'escribana para crearla',
    notaryCost: 'Costo único de la escribana, en pesos',
    once: ', una sola vez',
    exemptionLabel: 'Exoneración de IRAE',
    have: ['No tengo', 'Tengo'],
    exemption: 'la exoneración de IRAE por software.',
    family: 'Familia y salud',
    disabledLabel: 'Hijos con discapacidad a cargo',
    disabledOption: (n: string) => (n === '0' ? 'No tengo' : `Tengo ${n}`),
    disabled: (n: string) => `${n === '1' ? 'hijo' : 'hijos'} con discapacidad a cargo.`,
    fonasaLabel: 'Otra cobertura de FONASA',
    already: ['No tengo', 'Ya tengo'],
    fonasa: 'FONASA por otro trabajo.',
    contributions: 'Aportes y título',
    toCaja: 'Aporto a la Caja Profesional por la',
    cajaLabel: 'Categoría de Caja',
    ordinal: (n: number) => `${n}ª`,
    category: 'categoría.',
    toBps: 'Aporto a BPS por la categoría',
    bpsLabel: 'Categoría de BPS',
    bpsOption: (amount: string, minimum: boolean) => `${minimum ? 'mínima, ' : ''}de ${amount}`,
    degreeLabel: 'Título universitario o terciario',
    degree: 'título universitario o terciario',
    graduated: ': me recibí en',
    yearLabel: 'Año de egreso',
    career: 'de una carrera',
    careerLabel: 'Duración de la carrera',
    careers: [
      ['under4', 'de menos de 4 años'],
      ['fourPlus', 'de 4 años o más'],
      ['udelar5plus', 'de 5 años o más de UdelaR'],
    ],
    bpcIs: 'La BPC vale',
    bpcLabel: 'Valor de la BPC, en pesos',
  },
  en: {
    summary: 'More details',
    expenses: 'Expenses and clients',
    invoicingLabel: 'E-invoicing',
    pay: ['I don’t pay', 'I pay'],
    invoicing: 'for e-invoicing',
    invoicingCost: 'Monthly invoicing cost, in pesos',
    perMonth: 'a month',
    myClients: 'My clients are',
    clientsLabel: 'Clients',
    clients: [
      ['exterior', 'abroad'],
      ['local', 'in Uruguay'],
    ],
    company: 'The SAS',
    notaryLabel: 'Notary',
    need: ['I don’t need', 'I need'],
    notary: 'a notary to set it up',
    notaryCost: 'One-off notary cost, in pesos',
    once: ', only once',
    exemptionLabel: 'IRAE exemption',
    have: ['I don’t have', 'I have'],
    exemption: 'the IRAE exemption for software.',
    family: 'Family and health',
    disabledLabel: 'Dependent children with a disability',
    disabledOption: (n: string) => (n === '0' ? 'I have no' : `I have ${n}`),
    disabled: (n: string) => `dependent ${n === '1' ? 'child' : 'children'} with a disability.`,
    fonasaLabel: 'Other FONASA coverage',
    already: ['I don’t have', 'I already have'],
    fonasa: 'FONASA through another job.',
    contributions: 'Contributions and degree',
    toCaja: 'I contribute to Caja Profesional in category',
    cajaLabel: 'Caja category',
    ordinal: (n: number) => `${n}`,
    category: '.',
    toBps: 'I contribute to BPS in the category of',
    bpsLabel: 'BPS category',
    bpsOption: (amount: string, minimum: boolean) => `${amount}${minimum ? ', the minimum' : ''}`,
    degreeLabel: 'University or tertiary degree',
    degree: 'a university or tertiary degree',
    graduated: ': I graduated in',
    yearLabel: 'Graduation year',
    career: 'from a program',
    careerLabel: 'Degree length',
    careers: [
      ['under4', 'of less than 4 years'],
      ['fourPlus', 'of 4 years or more'],
      ['udelar5plus', 'of 5 years or more at UdelaR'],
    ],
    bpcIs: 'The BPC is worth',
    bpcLabel: 'BPC value, in pesos',
  },
} satisfies Record<
  string,
  { clients: ['exterior' | 'local', string][]; careers: [CareerDuration, string][] } & Record<string, unknown>
>;

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="font-round text-sm font-semibold text-muted">{title}</h2>
      <p className="font-round text-[17px] leading-[2.15] font-medium text-muted dark:text-ink">{children}</p>
    </section>
  );
}

interface MoreDetailsProps {
  form: SimulationForm;
  errorId: (name: FieldName) => string | undefined;
}

export default function MoreDetails({ form, errorId }: MoreDetailsProps) {
  const hasError = FIELDS.some(errorId);
  const [open, setOpen] = useState(false);
  const { locale } = form;
  const text = TEXT[locale];
  if (hasError && !open) setOpen(true);

  const regime = form.regime.value;
  const isSas = regime !== 'unipersonal';
  const hasCaja = regime === 'sas-con-caja';
  const family = form.family.value;
  const updateFamily = (change: Partial<FamilyForm>) => form.family.set({ ...family, ...change });
  const disabled = String(family.disabledChildrenCount).trim() || '0';
  const disabledCounts = [...new Set(['0', '1', '2', '3', '4', '5', disabled])];
  // 0 means no degree; the text being typed, even empty, means there is one
  const hasDegree = family.graduationYear !== 0;
  const minimumBfc = isSas ? SAS_MIN_BFC : UNIPERSONAL_MIN_BFC;
  const categories = BFC_CATEGORIES.filter((bfc) => bfc >= minimumBfc);
  const bpc = form.bpc.value.trim();

  const changed = [
    form.useFacturacion.value,
    form.clientType.value !== 'exterior',
    isSas && form.useEscribana.value,
    isSas && form.iraeExemption.value !== 'none',
    !hasCaja && disabled !== '0',
    !hasCaja && form.otherFonasa.value,
    !hasCaja && form.bpsCategory.value > minimumBfc,
    hasCaja && form.cajaCategory.value !== DEFAULT_CAJA_CATEGORY,
    !isSas && hasDegree,
    bpc !== '' && parseNumber(bpc) !== DEFAULT_BPC_2026,
  ].filter(Boolean).length;

  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="group mt-3">
      <summary
        onClick={(e) => {
          if (hasError) e.preventDefault();
        }}
        className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2.5 font-round font-semibold text-muted before:grid before:size-6 before:place-items-center before:rounded-full before:bg-raised before:text-lg before:leading-none before:text-key before:content-['+'] group-open:before:content-['–'] focus-visible:outline-3 focus-visible:outline-ink [&::-webkit-details-marker]:hidden"
      >
        {text.summary}
        {changed > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-key text-sm text-on-key">{changed}</span>
        )}
      </summary>
      <div className="mt-2 grid gap-5 rounded-3xl bg-surface px-4 py-5 text-left sm:px-7 min-[901px]:grid-cols-2 min-[901px]:gap-x-12">
        <Group title={text.expenses}>
          <PhraseSelect
            label={text.invoicingLabel}
            value={form.useFacturacion.value ? 'yes' : 'no'}
            options={yesNo(text.pay)}
            onChange={(value) => form.useFacturacion.set(value === 'yes')}
          />{' '}
          {text.invoicing}
          {form.useFacturacion.value && (
            <>
              :{' '}
              <span className="whitespace-nowrap">
                ${' '}
                <PhraseInput
                  label={text.invoicingCost}
                  value={form.facturacionCost.value}
                  onChange={form.facturacionCost.set}
                  errorId={errorId('facturacionCost')}
                />
              </span>{' '}
              {text.perMonth}
            </>
          )}
          . {text.myClients}{' '}
          <span className="whitespace-nowrap">
            <PhraseSelect
              label={text.clientsLabel}
              value={form.clientType.value}
              options={text.clients as ['exterior' | 'local', string][]}
              onChange={form.clientType.set}
            />
            .
          </span>
        </Group>

        {isSas && (
          <Group title={text.company}>
            <PhraseSelect
              label={text.notaryLabel}
              value={form.useEscribana.value ? 'yes' : 'no'}
              options={yesNo(text.need)}
              onChange={(value) => form.useEscribana.set(value === 'yes')}
            />{' '}
            {text.notary}
            {form.useEscribana.value && (
              <>
                :{' '}
                <span className="whitespace-nowrap">
                  ${' '}
                  <PhraseInput
                    label={text.notaryCost}
                    value={form.escribanaCost.value}
                    onChange={form.escribanaCost.set}
                    errorId={errorId('escribanaCost')}
                  />
                </span>
                {text.once}
              </>
            )}
            .{' '}
            <PhraseSelect
              label={text.exemptionLabel}
              value={form.iraeExemption.value}
              options={[
                ['none', text.have[0]],
                ['full', text.have[1]],
              ]}
              onChange={form.iraeExemption.set}
            />{' '}
            {text.exemption}
          </Group>
        )}

        {!hasCaja && (
          <Group title={text.family}>
            <PhraseSelect
              label={text.disabledLabel}
              value={disabled}
              options={disabledCounts.map((n) => [n, text.disabledOption(n)] as const)}
              onChange={(n) => updateFamily({ disabledChildrenCount: Number(n) })}
              errorId={errorId('disabledChildrenCount')}
            />{' '}
            {text.disabled(disabled)}{' '}
            <PhraseSelect
              label={text.fonasaLabel}
              value={form.otherFonasa.value ? 'yes' : 'no'}
              options={yesNo(text.already)}
              onChange={(value) => form.otherFonasa.set(value === 'yes')}
            />{' '}
            {text.fonasa}
          </Group>
        )}

        <Group title={text.contributions}>
          {hasCaja ? (
            <>
              {text.toCaja}{' '}
              <PhraseSelect
                label={text.cajaLabel}
                value={String(form.cajaCategory.value)}
                options={CAJA_NOTIONAL_SALARIES.map((_, i) => [String(i + 1), text.ordinal(i + 1)] as const)}
                onChange={(category) => form.cajaCategory.set(Number(category))}
              />
              {form.locale === 'es' && ' '}
              {text.category}{' '}
            </>
          ) : (
            <>
              {text.toBps}{' '}
              <span className="whitespace-nowrap">
                <PhraseSelect
                  label={text.bpsLabel}
                  value={String(Math.max(minimumBfc, form.bpsCategory.value))}
                  options={categories.map(
                    (bfc, i) =>
                      [
                        String(bfc),
                        text.bpsOption(formatMoney(bpsAmount(regime, bfc), 'UYU', locale), i === 0),
                      ] as const,
                  )}
                  onChange={(bfc) => form.bpsCategory.set(Number(bfc))}
                />
                .
              </span>{' '}
            </>
          )}
          {!isSas && (
            <>
              <PhraseSelect
                label={text.degreeLabel}
                value={hasDegree ? 'yes' : 'no'}
                options={yesNo(text.have)}
                onChange={(value) => updateFamily({ graduationYear: value === 'yes' ? '' : 0 })}
              />{' '}
              {text.degree}
              {hasDegree && (
                <>
                  {text.graduated}{' '}
                  <PhraseInput
                    label={text.yearLabel}
                    inputMode="numeric"
                    value={String(family.graduationYear)}
                    onChange={(graduationYear) => updateFamily({ graduationYear })}
                    errorId={errorId('graduationYear')}
                  />{' '}
                  {text.career}{' '}
                  <PhraseSelect<CareerDuration>
                    label={text.careerLabel}
                    value={family.careerDuration}
                    options={text.careers as [CareerDuration, string][]}
                    onChange={(careerDuration) => updateFamily({ careerDuration })}
                  />
                </>
              )}
              .{' '}
            </>
          )}
          {text.bpcIs}{' '}
          <span className="whitespace-nowrap">
            ${' '}
            <PhraseInput
              label={text.bpcLabel}
              value={form.bpc.value}
              onChange={form.bpc.set}
              placeholder={formatNumber(DEFAULT_BPC_2026, locale)}
              errorId={errorId('bpc')}
            />
            .
          </span>
        </Group>
      </div>
    </details>
  );
}
