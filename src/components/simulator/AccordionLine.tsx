import { useState, type ReactNode } from 'react';
import { formatUyu } from '../../utils/format';

interface AccordionLineProps {
  label: string;
  value: number;
  darkMode: boolean;
  children: ReactNode;
}

/** A charge line that expands to show its detail */
export default function AccordionLine({ label, value, darkMode, children }: AccordionLineProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <button
        data-line
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex justify-between items-center py-2 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
      >
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            className={`w-3 h-3 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
          </svg>
          <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>{label}</span>
        </span>
        <span className="font-medium text-red-700 dark:text-red-300">-{formatUyu(value)}</span>
      </button>
      {expanded && (
        <div className="ml-5 py-2 space-y-1 border-l-2 border-gray-300 dark:border-gray-600 pl-3">{children}</div>
      )}
    </div>
  );
}
