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

const yesNo = (no: string, yes: string) =>
  [
    ['no', no],
    ['yes', yes],
  ] as const;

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
        Más detalles
        {changed > 0 && (
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-key text-sm text-on-key">{changed}</span>
        )}
      </summary>
      <div className="mt-2 grid gap-5 rounded-3xl bg-surface px-4 py-5 text-left sm:px-7 min-[901px]:grid-cols-2 min-[901px]:gap-x-12">
        <Group title="Gastos y clientes">
          <PhraseSelect
            label="Facturación electrónica"
            value={form.useFacturacion.value ? 'yes' : 'no'}
            options={yesNo('No pago', 'Pago')}
            onChange={(value) => form.useFacturacion.set(value === 'yes')}
          />{' '}
          facturación electrónica
          {form.useFacturacion.value && (
            <>
              :{' '}
              <span className="whitespace-nowrap">
                ${' '}
                <PhraseInput
                  label="Costo mensual de facturación, en pesos"
                  value={form.facturacionCost.value}
                  onChange={form.facturacionCost.set}
                  errorId={errorId('facturacionCost')}
                />
              </span>{' '}
              por mes
            </>
          )}
          . Mis clientes son{' '}
          <span className="whitespace-nowrap">
            <PhraseSelect
              label="Clientes"
              value={form.clientType.value}
              options={[
                ['exterior', 'del exterior'],
                ['local', 'de Uruguay'],
              ]}
              onChange={form.clientType.set}
            />
            .
          </span>
        </Group>

        {isSas && (
          <Group title="La SAS">
            <PhraseSelect
              label="Escribana"
              value={form.useEscribana.value ? 'yes' : 'no'}
              options={yesNo('No necesito', 'Necesito')}
              onChange={(value) => form.useEscribana.set(value === 'yes')}
            />{' '}
            escribana para crearla
            {form.useEscribana.value && (
              <>
                :{' '}
                <span className="whitespace-nowrap">
                  ${' '}
                  <PhraseInput
                    label="Costo único de la escribana, en pesos"
                    value={form.escribanaCost.value}
                    onChange={form.escribanaCost.set}
                    errorId={errorId('escribanaCost')}
                  />
                </span>
                , una sola vez
              </>
            )}
            .{' '}
            <PhraseSelect
              label="Exoneración de IRAE"
              value={form.iraeExemption.value}
              options={[
                ['none', 'No tengo'],
                ['full', 'Tengo'],
              ]}
              onChange={form.iraeExemption.set}
            />{' '}
            la exoneración de IRAE por software.
          </Group>
        )}

        {!hasCaja && (
          <Group title="Familia y salud">
            <PhraseSelect
              label="Hijos con discapacidad a cargo"
              value={disabled}
              options={disabledCounts.map((n) => [n, n === '0' ? 'No tengo' : `Tengo ${n}`] as const)}
              onChange={(n) => updateFamily({ disabledChildrenCount: Number(n) })}
              errorId={errorId('disabledChildrenCount')}
            />{' '}
            {disabled === '1' ? 'hijo' : 'hijos'} con discapacidad a cargo.{' '}
            <PhraseSelect
              label="Otra cobertura de FONASA"
              value={form.otherFonasa.value ? 'yes' : 'no'}
              options={yesNo('No tengo', 'Ya tengo')}
              onChange={(value) => form.otherFonasa.set(value === 'yes')}
            />{' '}
            FONASA por otro trabajo.
          </Group>
        )}

        <Group title="Aportes y título">
          {hasCaja ? (
            <>
              Aporto a la Caja Profesional por la{' '}
              <PhraseSelect
                label="Categoría de Caja"
                value={String(form.cajaCategory.value)}
                options={CAJA_NOTIONAL_SALARIES.map((_, i) => [String(i + 1), `${i + 1}ª`] as const)}
                onChange={(category) => form.cajaCategory.set(Number(category))}
              />{' '}
              categoría.{' '}
            </>
          ) : (
            <>
              Aporto a BPS por la categoría{' '}
              <span className="whitespace-nowrap">
                <PhraseSelect
                  label="Categoría de BPS"
                  value={String(Math.max(minimumBfc, form.bpsCategory.value))}
                  options={categories.map(
                    (bfc, i) =>
                      [
                        String(bfc),
                        `${i === 0 ? 'mínima, ' : ''}de ${formatMoney(bpsAmount(regime, bfc), 'UYU')}`,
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
                label="Título universitario o terciario"
                value={hasDegree ? 'yes' : 'no'}
                options={yesNo('No tengo', 'Tengo')}
                onChange={(value) => updateFamily({ graduationYear: value === 'yes' ? '' : 0 })}
              />{' '}
              título universitario o terciario
              {hasDegree && (
                <>
                  : me recibí en{' '}
                  <PhraseInput
                    label="Año de egreso"
                    inputMode="numeric"
                    value={String(family.graduationYear)}
                    onChange={(graduationYear) => updateFamily({ graduationYear })}
                    errorId={errorId('graduationYear')}
                  />{' '}
                  de una carrera{' '}
                  <PhraseSelect<CareerDuration>
                    label="Duración de la carrera"
                    value={family.careerDuration}
                    options={[
                      ['under4', 'de menos de 4 años'],
                      ['fourPlus', 'de 4 años o más'],
                      ['udelar5plus', 'de 5 años o más de UdelaR'],
                    ]}
                    onChange={(careerDuration) => updateFamily({ careerDuration })}
                  />
                </>
              )}
              .{' '}
            </>
          )}
          La BPC vale{' '}
          <span className="whitespace-nowrap">
            ${' '}
            <PhraseInput
              label="Valor de la BPC, en pesos"
              value={form.bpc.value}
              onChange={form.bpc.set}
              placeholder={formatNumber(DEFAULT_BPC_2026)}
              errorId={errorId('bpc')}
            />
            .
          </span>
        </Group>
      </div>
    </details>
  );
}
