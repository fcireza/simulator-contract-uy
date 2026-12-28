import ThemeCard from '../ui/ThemeCard';
import AmountField from './AmountField';
import RegimeSelector from './RegimeSelector';
import SimulationFields, { type SimulationProps } from './SimulationFields';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

export default function ReverseSim(props: SimulationProps) {
  const { darkMode } = useDarkModeContext();
  const { form, errors } = props;

  return (
    <ThemeCard className="max-w-md mx-auto space-y-4">
      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Simulación Inversa</h2>
      <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
        Ingresá el ingreso neto que querés obtener y calculamos el bruto necesario.
      </p>
      <RegimeSelector form={form} />
      <SimulationFields
        {...props}
        submitLabel="Calcular Ingreso Requerido"
        submitClass="bg-accent text-primary-800 hover:bg-yellow-400"
        amountField={
          <AmountField
            label="Ingreso Neto Deseado"
            amount={form.target.value}
            onChange={form.target.set}
            currency={form.currency.value}
            rate={form.rate.value}
            placeholders={{ USD: '2000', UYU: '80000' }}
            error={errors.amount}
          />
        }
      />
    </ThemeCard>
  );
}
