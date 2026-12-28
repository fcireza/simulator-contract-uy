import { type ReactNode, useId, useState } from 'react';
import { useDarkModeContext } from '../../hooks/DarkModeContext';

interface CollapsibleSectionProps {
  title: string;
  children: ReactNode;
  /** Opens the section to show an error; it stays open once the error is gone, so the field is not lost mid-edit */
  forceOpen?: boolean;
}

export default function CollapsibleSection({ title, children, forceOpen = false }: CollapsibleSectionProps) {
  const { darkMode } = useDarkModeContext();
  const [isOpen, setIsOpen] = useState(false);
  if (forceOpen && !isOpen) setIsOpen(true);
  const expanded = isOpen;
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
