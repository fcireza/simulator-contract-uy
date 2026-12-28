import ThemeCard from '../ui/ThemeCard';
import AmountField from './AmountField';
import RegimeSelector from './RegimeSelector';
import SimulationFields, { type SimulationProps } from './SimulationFields';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

export default function Inputs(props: SimulationProps) {
  const { darkMode } = useDarkModeContext();
  const { form, errors } = props;

  return (
    <ThemeCard className="max-w-md mx-auto space-y-4">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Simulación de Ingresos</h2>
      <RegimeSelector form={form} />
      <SimulationFields
        {...props}
        submitLabel="Calcular"
        submitClass="bg-primary-600 text-white hover:bg-primary-700"
        amountField={
          <AmountField
            label="Ingreso Mensual"
            amount={form.income.value}
            onChange={form.income.set}
            currency={form.currency.value}
            rate={form.rate.value}
            placeholders={{ USD: '3000', UYU: '120000' }}
            error={errors.amount}
          />
        }
      />
    </ThemeCard>
  );
}
