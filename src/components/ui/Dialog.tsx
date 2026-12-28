import { useEffect, useRef, type ReactNode } from 'react';

const FOCUSABLE = 'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

interface DialogProps {
  label: string;
  onClose: () => void;
  overlayClassName: string;
  className: string;
  children: ReactNode;
}

/** Modal dialog: traps focus, closes on Escape or a backdrop click and restores focus on close. */
export default function Dialog({ label, onClose, overlayClassName, className, children }: DialogProps) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    const focusable = () => [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)];
    focusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      const { key: pressed, shiftKey } = event;
      if (pressed === 'Escape') {
        closeRef.current();
        return;
      }
      if (pressed !== 'Tab') return;
      const items = focusable();
      const first = items[0];
      const last = items[items.length - 1];
      if (document.activeElement === (shiftKey ? first : last) || !dialog.contains(document.activeElement)) {
        event.preventDefault();
        (shiftKey ? last : first)?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      opener?.focus();
    };
  }, []);

  return (
    <div className={`fixed inset-0 flex items-center justify-center p-4 ${overlayClassName}`} onClick={onClose}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={className}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}
