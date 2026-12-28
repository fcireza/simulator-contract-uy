import { useId, type ReactNode } from 'react';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

interface TextFieldProps {
  label: ReactNode;
  value: string | number;
  onChange: (value: string) => void;
  error?: string;
  /** Extra content beside the label, outside of it */
  aside?: ReactNode;
  /** Text under the field */
  hint?: ReactNode;
  placeholder?: string;
  inputMode?: 'numeric' | 'decimal';
  compact?: boolean;
}

export default function TextField({
  label,
  value,
  onChange,
  error,
  aside,
  hint,
  placeholder,
  inputMode = 'numeric',
  compact = false,
}: TextFieldProps) {
  const { darkMode } = useDarkModeContext();
  const id = useId();
  const errorId = `${id}-error`;
  const labelClass = darkMode ? 'text-gray-300' : 'text-gray-700';
  const inputClass = darkMode
    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-primary-400'
    : 'border-gray-300 focus:ring-primary-500';
  const sizeClass = compact ? 'w-28 px-2 py-1 text-sm rounded' : 'w-full px-4 py-2 rounded-lg';

  return (
    <div>
      <div className="flex items-center gap-1 mb-1">
        <label htmlFor={id} className={`${compact ? 'text-xs' : 'text-sm font-medium'} ${labelClass}`}>
          {label}
        </label>
        {aside}
      </div>
      <input
        id={id}
        type="text"
        inputMode={inputMode}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`border focus:ring-2 focus:border-transparent ${sizeClass} ${inputClass}`}
        placeholder={placeholder}
      />
      {error && (
        <p id={errorId} className="text-red-700 dark:text-red-300 text-xs mt-1">
          {error}
        </p>
      )}
      {hint}
    </div>
  );
}
