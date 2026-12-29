import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  /** Accessible name, needed when the trigger is only an icon */
  label?: string;
}

/** The bubble is placed against the closest positioned ancestor, so that it can use its width */
export default function Tooltip({ content, children, label }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const { key: pressed } = event;
      if (pressed === 'Escape') setOpen(false);
    };
    const onPress = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPress);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPress);
    };
  }, [open]);

  return (
    <span
      ref={root}
      className="inline-flex"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={(event) => {
        if (!event.currentTarget.contains(document.activeElement)) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setOpen(true)}
        className="inline-flex size-11 cursor-help items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-ink"
      >
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        hidden={!open}
        className="absolute top-full left-0 z-20 w-80 max-w-full rounded-2xl border border-edge bg-raised px-4 py-3 text-left text-sm font-normal text-ink shadow-xl"
      >
        {content}
      </span>
    </span>
  );
}
