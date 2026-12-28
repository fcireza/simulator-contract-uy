import CollapsibleSection from '../ui/CollapsibleSection';
import TextField from '../ui/TextField';
import SelectField from '../ui/SelectField';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import {
  FIRST_GRADUATION_YEAR,
  type FamilyForm,
  type FormErrors,
  type SimulationForm,
} from '../../hooks/useSimulationForm';
import { SOLIDARITY_FUND } from '../../data/taxParameters';
import type { CareerDuration } from '../../utils/taxCalculator';

const CAREERS: { value: CareerDuration; label: string }[] = [
  { value: 'under4', label: 'Menos de 4 años' },
  { value: 'fourPlus', label: '4 años o más' },
  { value: 'udelar5plus', label: '5 años o más en UdelaR' },
];

function fundHint(years: number): string {
  if (years < SOLIDARITY_FUND.firstYear) {
    return `→ Faltan ${SOLIDARITY_FUND.firstYear - years} año(s) para el Fondo de Solidaridad`;
  }
  if (years >= SOLIDARITY_FUND.endYear) return '→ Ya no corresponde aportar al Fondo de Solidaridad';
  return '→ El Fondo de Solidaridad depende de la carrera y del ingreso';
}

export default function FamilyFields({ form, errors }: { form: SimulationForm; errors: FormErrors }) {
  const { darkMode } = useDarkModeContext();
  const family = form.family.value;
  const update = (change: Partial<FamilyForm>) => form.family.set({ ...family, ...change });
  // Text being typed is a string, so an emptied count keeps the box checked
  const hasChildren = family.childrenCount !== 0 || family.disabledChildrenCount !== 0;
  const year = Number(family.graduationYear);
  const currentYear = new Date().getFullYear();
  const showYearDetail = year >= FIRST_GRADUATION_YEAR && year <= currentYear && !errors.graduationYear;
  const checkboxClass = `flex items-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`;

  return (
    <CollapsibleSection
      title="Situación Familiar"
      forceOpen={!!(errors.childrenCount || errors.disabledChildrenCount || errors.graduationYear)}
    >
      <div className="space-y-3">
        <label className={checkboxClass}>
          <input
            type="checkbox"
            checked={family.hasSpouse}
            onChange={(e) => update({ hasSpouse: e.target.checked })}
            className="mr-2"
          />
          <span className="text-sm">Cónyuge a cargo</span>
        </label>

        <div>
          <label className={checkboxClass}>
            <input
              type="checkbox"
              checked={hasChildren}
              onChange={(e) => update({ childrenCount: e.target.checked ? 1 : 0, disabledChildrenCount: 0 })}
              className="mr-2"
            />
            <span className="text-sm">Hijos a cargo</span>
          </label>
          {hasChildren && (
            <div className="flex items-start gap-3 ml-6 mt-2">
              <TextField
                compact
                label="Sin discapacidad"
                value={family.childrenCount}
                onChange={(childrenCount) => update({ childrenCount })}
                error={errors.childrenCount}
              />
              <TextField
                compact
                label="Con discapacidad"
                value={family.disabledChildrenCount}
                onChange={(disabledChildrenCount) => update({ disabledChildrenCount })}
                error={errors.disabledChildrenCount}
              />
            </div>
          )}
        </div>

        {form.regime.value === 'unipersonal' && (
          <>
            <TextField
              compact
              label="Año de graduación universitaria"
              value={family.graduationYear || ''}
              onChange={(graduationYear) => update({ graduationYear: graduationYear || 0 })}
              placeholder="Ej: 2018"
              error={errors.graduationYear}
              hint={
                showYearDetail && (
                  <p className={`text-xs mt-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {fundHint(currentYear - year)}
                  </p>
                )
              }
            />
            {showYearDetail && (
              <SelectField
                label="Duración de la carrera"
                value={family.careerDuration}
                options={CAREERS}
                onChange={(careerDuration) => update({ careerDuration })}
              />
            )}
          </>
        )}
      </div>
    </CollapsibleSection>
  );
}
