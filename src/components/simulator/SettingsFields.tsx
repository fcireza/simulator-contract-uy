import TextField from '../ui/TextField';
import SelectField from '../ui/SelectField';
import ExchangeRateField from './ExchangeRateField';
import ClientTypeField from './ClientTypeField';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import type { FormErrors, SimulationForm } from '../../hooks/useSimulationForm';
import { BFC_CATEGORIES, CAJA_NOTIONAL_SALARIES, SAS_MIN_BFC, UNIPERSONAL_MIN_BFC } from '../../data/taxParameters';
import { calculateNet, DEFAULT_BPC_2026, type TaxCalculationInput } from '../../utils/taxCalculator';
import { formatPesos } from '../../utils/format';

/** The engine's own contributions for a category */
function contributions(input: Partial<TaxCalculationInput>) {
  return calculateNet({
    incomeUsd: 1,
    exchangeRate: 1,
    clientType: 'exterior',
    regime: 'unipersonal',
    useAccountant: false,
    useEscribana: false,
    useFacturacion: false,
    ...input,
  });
}

/** Exchange rate, BPC, client type and contribution settings, the same for both modes */
export default function SettingsFields({ form, errors }: { form: SimulationForm; errors: FormErrors }) {
  const { darkMode } = useDarkModeContext();
  const regime = form.regime.value;
  const labelClass = darkMode ? 'text-gray-300' : 'text-gray-700';
  const radioLabelClass = darkMode ? 'text-gray-300' : 'text-gray-600';
  const minimumBfc = regime === 'unipersonal' ? UNIPERSONAL_MIN_BFC : SAS_MIN_BFC;

  return (
    <>
      <ExchangeRateField rate={form.rate} error={errors.rate} />

      <TextField
        label={
          <>
            BPC ($){' '}
            <span className={`text-xs font-normal ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>
              (opcional, default {DEFAULT_BPC_2026})
            </span>
          </>
        }
        value={form.bpc.value}
        onChange={form.bpc.set}
        placeholder={String(DEFAULT_BPC_2026)}
        error={errors.bpc}
      />

      <ClientTypeField
        value={form.clientType.value}
        onChange={form.clientType.set}
        labelClass={labelClass}
        radioLabelClass={radioLabelClass}
      />

      {regime === 'sas-con-caja' ? (
        <SelectField
          label="Categoría de Caja Profesional"
          value={form.cajaCategory.value}
          onChange={form.cajaCategory.set}
          options={CAJA_NOTIONAL_SALARIES.map((_, index) => {
            const { cajaProfesional } = contributions({ regime, cajaCategory: index + 1 });
            return { value: index + 1, label: `Categoría ${index + 1}: ${formatPesos(cajaProfesional)} por mes` };
          })}
        />
      ) : (
        <>
          <SelectField<number>
            label="Categoría BPS"
            value={Math.max(minimumBfc, form.bpsCategory.value)}
            onChange={form.bpsCategory.set}
            options={BFC_CATEGORIES.filter((bfc) => bfc >= minimumBfc).map((bfc) => {
              const { bpsAmount } = contributions({ regime, bpsCategoryBfc: bfc });
              return { value: bfc, label: `${bfc} BFC: ${formatPesos(bpsAmount!)} por mes` };
            })}
          />
          <label className={`flex items-center text-sm ${labelClass}`}>
            <input
              type="checkbox"
              checked={form.otherFonasa.value}
              onChange={(e) => form.otherFonasa.set(e.target.checked)}
              className="mr-2"
            />
            Ya tengo cobertura FONASA por otra actividad
          </label>
        </>
      )}
    </>
  );
}
