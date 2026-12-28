import { type ReactNode, useId, useState } from 'react';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

interface CollapsibleSectionProps {
  title: string;
  children: ReactNode;
  /** Keeps the section open, so that an error inside it stays on screen */
  forceOpen?: boolean;
}

export default function CollapsibleSection({ title, children, forceOpen = false }: CollapsibleSectionProps) {
  const { darkMode } = useDarkModeContext();
  const [isOpen, setIsOpen] = useState(false);
  const expanded = isOpen || forceOpen;
  const id = useId();

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(!expanded)}
        aria-expanded={expanded}
        aria-controls={id}
        className={`flex items-center justify-between w-full text-left font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}
      >
        <span>{title}</span>
        <svg
          aria-hidden="true"
          className={`w-4 h-4 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <div id={id} hidden={!expanded} className="ml-2">
        {expanded && children}
      </div>
    </div>
  );
}
