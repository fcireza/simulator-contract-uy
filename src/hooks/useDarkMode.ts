import { useState, useCallback } from 'react';
import { useHydrating } from './useHydrating';

export const DARK_MODE_KEY = 'simulator-it-dark-mode';

function readStored(): boolean {
  try {
    const stored = localStorage.getItem(DARK_MODE_KEY);
    return stored !== null ? stored === 'true' : true;
  } catch {
    return true;
  }
}

export function useDarkMode() {
  const hydrating = useHydrating();
  const [darkMode, setDarkMode] = useState(() => (hydrating ? true : readStored()));
  const [loaded, setLoaded] = useState(!hydrating);
  if (!loaded && !hydrating) {
    setLoaded(true);
    setDarkMode(readStored());
  }

  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DARK_MODE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return { darkMode, toggleDarkMode };
}
