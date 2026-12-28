import { useId } from 'react';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

interface SelectFieldProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}

export default function SelectField<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SelectFieldProps<T>) {
  const { darkMode } = useDarkModeContext();
  const id = useId();

  return (
    <div>
      <label htmlFor={id} className={`block text-sm font-medium mb-1 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(options[e.target.selectedIndex].value)}
        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent ${
          darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-300'
        }`}
      >
        {options.map(({ value: optionValue, label: optionLabel }) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
