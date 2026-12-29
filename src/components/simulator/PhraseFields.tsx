import type { InputHTMLAttributes } from 'react';

/** What can be changed stands out from the rest of the sentence */
const EDITABLE =
  'field-sizing-content max-w-full border-b-2 border-key bg-field py-0.5 font-bold leading-tight text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink aria-invalid:border-down';

interface PhraseSelectProps<T extends string> {
  label: string;
  value: T;
  options: readonly (readonly [value: T, text: string])[];
  onChange: (value: T) => void;
  errorId?: string;
}

export function PhraseSelect<T extends string>({ label, value, options, onChange, errorId }: PhraseSelectProps<T>) {
  return (
    <span className="relative inline-block max-w-full">
      <select
        aria-label={label}
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId}
        value={value}
        onChange={(e) => onChange(options[e.target.selectedIndex][0])}
        className={`${EDITABLE} cursor-pointer appearance-none rounded-t-lg rounded-b-sm pr-7 pl-2`}
      >
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
      <svg
        aria-hidden="true"
        viewBox="0 0 12 8"
        className="pointer-events-none absolute top-1/2 right-2 w-2.5 -translate-y-1/2 fill-key"
      >
        <path d="M0 0h12L6 8z" />
      </svg>
    </span>
  );
}

interface PhraseInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  errorId?: string;
}

export function PhraseInput({ label, value, onChange, errorId, ...props }: PhraseInputProps) {
  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      {...props}
      aria-label={label}
      aria-invalid={errorId ? true : undefined}
      aria-describedby={errorId}
      size={Math.max(4, value.length)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${EDITABLE} min-w-16 rounded-none px-2 placeholder:text-muted`}
    />
  );
}
