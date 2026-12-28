import { useId } from 'react';
import { VAT_RATE } from '../../data/taxParameters';
import { formatPercent } from '../../utils/format';

interface ClientTypeFieldProps {
  value: 'local' | 'exterior';
  onChange: (value: 'local' | 'exterior') => void;
  labelClass: string;
  radioLabelClass: string;
}

export default function ClientTypeField({ value, onChange, labelClass, radioLabelClass }: ClientTypeFieldProps) {
  const name = useId();

  return (
    <fieldset>
      <legend className={`block text-sm font-medium ${labelClass} mb-2`}>Tipo de Cliente</legend>
      <div className="flex gap-4">
        <label className={`flex items-center ${radioLabelClass}`}>
          <input
            type="radio"
            name={name}
            checked={value === 'exterior'}
            onChange={() => onChange('exterior')}
            className="mr-2"
          />
          Exterior (IVA 0%)
        </label>
        <label className={`flex items-center ${radioLabelClass}`}>
          <input
            type="radio"
            name={name}
            checked={value === 'local'}
            onChange={() => onChange('local')}
            className="mr-2"
          />
          Local (IVA {formatPercent(VAT_RATE)})
        </label>
      </div>
    </fieldset>
  );
}
