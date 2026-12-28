import { useId } from 'react';
import SelectField from '../ui/SelectField';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import type { SimulationForm } from '../../hooks/useSimulationForm';
import { IRAE_RATE } from '../../data/taxParameters';
import { IRAE_EXEMPTION_CONDITION } from '../../data/guideData';
import { formatPercent } from '../../utils/format';
import type { IraeExemption } from '../../utils/taxCalculator';

const IRAE_OPTIONS: { value: IraeExemption; label: string; activeClass: string }[] = [
  { value: 'none', label: 'Sin', activeClass: 'bg-red-500 text-white' },
  { value: 'full', label: 'Total', activeClass: 'bg-green-500 text-white' },
];

export default function RegimeSelector({ form }: { form: SimulationForm }) {
  const { darkMode } = useDarkModeContext();
  const id = useId();
  const { value: regime, set: setRegime } = form.regime;
  const isSas = regime !== 'unipersonal';
  const hasCaja = regime === 'sas-con-caja';
  const exempt = form.iraeExemption.value === 'full';
  const labelClass = darkMode ? 'text-gray-300' : 'text-gray-700';
  const mutedClass = `text-xs mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`;

  return (
    <div className="mb-4">
      <SelectField<'unipersonal' | 'sas'>
        label="Régimen Impositivo"
        value={isSas ? 'sas' : 'unipersonal'}
        options={[
          { value: 'unipersonal', label: 'Unipersonal (IRPF + BPS/FONASA)' },
          { value: 'sas', label: 'SAS (Sociedad Anónima Simplificada)' },
        ]}
        onChange={(value) => setRegime(value === 'sas' ? 'sas-sin-caja' : 'unipersonal')}
      />

      {isSas && (
        <>
          <div className="mt-3 flex items-center justify-between">
            <span id={`${id}-caja`} className={`text-sm ${labelClass}`}>
              Aporta a Caja Profesional
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={hasCaja}
              aria-labelledby={`${id}-caja`}
              onClick={() => setRegime(hasCaja ? 'sas-sin-caja' : 'sas-con-caja')}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${
                hasCaja ? 'bg-primary-600' : darkMode ? 'bg-gray-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  hasCaja ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="mt-3" role="group" aria-labelledby={`${id}-irae`}>
            <span id={`${id}-irae`} className={`block text-sm font-medium ${labelClass} mb-1.5`}>
              Exoneración IRAE (software)
            </span>
            <div
              className={`flex rounded-lg overflow-hidden border ${darkMode ? 'border-gray-600' : 'border-gray-300'}`}
            >
              {IRAE_OPTIONS.map((option) => {
                const active = form.iraeExemption.value === option.value;
                const idleClass = darkMode
                  ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100';
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => form.iraeExemption.set(option.value)}
                    className={`flex-1 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500 ${
                      active ? option.activeClass : idleClass
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className={mutedClass}>{IRAE_EXEMPTION_CONDITION}</p>
          </div>

          <p className={mutedClass}>
            → SAS {hasCaja ? 'con' : 'sin'} Caja Profesional (
            {exempt ? 'IRAE y dividendos exonerados' : `IRAE ${formatPercent(IRAE_RATE)}`} +{' '}
            {hasCaja ? 'Caja' : 'BPS y FONASA'})
          </p>
        </>
      )}
    </div>
  );
}
