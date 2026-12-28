import CollapsibleSection from '../ui/CollapsibleSection';
import TextField from '../ui/TextField';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import type { Field, FormErrors, SimulationForm } from '../../hooks/useSimulationForm';

interface ServiceProps {
  name: string;
  costLabel: string;
  used: Field<boolean>;
  cost: Field<string>;
  error?: string;
}

function Service({ name, costLabel, used, cost, error }: ServiceProps) {
  const { darkMode } = useDarkModeContext();

  return (
    <div className="space-y-1">
      <label className={`flex items-center ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        <input type="checkbox" checked={used.value} onChange={(e) => used.set(e.target.checked)} className="mr-2" />
        <span className="text-sm">{name}</span>
      </label>
      {used.value && (
        <div className="ml-6">
          <TextField compact label={costLabel} value={cost.value} onChange={cost.set} error={error} />
        </div>
      )}
    </div>
  );
}

export default function ServicesFields({ form, errors }: { form: SimulationForm; errors: FormErrors }) {
  return (
    <CollapsibleSection
      title="Servicios y gastos"
      forceOpen={!!(errors.accountantCost || errors.escribanaCost || errors.facturacionCost)}
    >
      <div className="space-y-2">
        <Service
          name="Servicio de Contador"
          costLabel="Costo mensual de contador (UYU)"
          used={form.useAccountant}
          cost={form.accountantCost}
          error={errors.accountantCost}
        />
        {form.regime.value !== 'unipersonal' && (
          <Service
            name="Servicio de Escribana (SAS)"
            costLabel="Costo único de escribana (UYU)"
            used={form.useEscribana}
            cost={form.escribanaCost}
            error={errors.escribanaCost}
          />
        )}
        <Service
          name="Servicio de Facturación"
          costLabel="Costo mensual de facturación (UYU)"
          used={form.useFacturacion}
          cost={form.facturacionCost}
          error={errors.facturacionCost}
        />
      </div>
    </CollapsibleSection>
  );
}
