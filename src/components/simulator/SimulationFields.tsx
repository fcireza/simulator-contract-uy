import type { ReactNode } from 'react';
import SettingsFields from './SettingsFields';
import FamilyFields from './FamilyFields';
import ServicesFields from './ServicesFields';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import type { FormErrors, SimulationForm } from '../../hooks/useSimulationForm';

export interface SimulationProps {
  form: SimulationForm;
  errors: FormErrors;
  onSubmit: () => void;
  onClear: () => void;
}

interface SimulationFieldsProps extends SimulationProps {
  amountField: ReactNode;
  submitLabel: string;
  submitClass: string;
}

/** Everything both modes share below the regime selector */
export default function SimulationFields({
  form,
  errors,
  onSubmit,
  onClear,
  amountField,
  submitLabel,
  submitClass,
}: SimulationFieldsProps) {
  const { darkMode } = useDarkModeContext();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      {amountField}
      <SettingsFields form={form} errors={errors} />
      {form.regime.value !== 'sas-con-caja' && <FamilyFields form={form} errors={errors} />}
      <ServicesFields form={form} errors={errors} />

      <button type="submit" className={`w-full py-3 rounded-lg font-semibold transition-colors ${submitClass}`}>
        {submitLabel}
      </button>
      <button
        type="button"
        onClick={onClear}
        className={`w-full text-sm py-1 rounded-lg transition-colors ${
          darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Limpiar datos guardados
      </button>
      {Object.keys(errors).length > 0 && (
        <p role="alert" className="text-red-700 dark:text-red-300 text-sm mt-1">
          Revisá los campos marcados.
        </p>
      )}
    </form>
  );
}
