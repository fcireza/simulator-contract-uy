import { useId, useState, type ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  /** Accessible name, needed when the trigger is only an icon */
  label?: string;
}

export default function Tooltip({ content, children, label }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const id = useId();

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-label={label}
        aria-describedby={isVisible ? id : undefined}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        onClick={() => setIsVisible(true)}
        onKeyDown={(event) => {
          const { key: pressed } = event;
          if (pressed !== 'Escape' || !isVisible) return;
          // Keeps a surrounding dialog open
          event.stopPropagation();
          setIsVisible(false);
        }}
        className="inline-flex items-center cursor-help"
      >
        {children}
      </button>
      {isVisible && (
        <span
          id={id}
          role="tooltip"
          className="absolute z-50 w-64 px-3 py-2 mt-1 text-xs font-normal text-white bg-gray-900 rounded-lg shadow-lg -left-2 bottom-full"
        >
          {content}
        </span>
      )}
    </span>
  );
}
