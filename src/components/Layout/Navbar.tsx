import { useState, useCallback } from 'react';
import Logo from '../ui/Logo';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import Link from '../../routing/Link';
import { useRoute } from '../../routing/router';
import type { RoutePath } from '../../seo/routes';

interface NavbarProps {
  toggleDarkMode: () => void;
}

const navLinks: { to: RoutePath; label: string }[] = [
  { to: '/', label: 'Simulador' },
  { to: '/guia', label: 'Guía Contractor' },
  { to: '/acerca', label: 'Acerca' },
];

export default function Navbar({ toggleDarkMode }: NavbarProps) {
  const { darkMode } = useDarkModeContext();
  const route = useRoute();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleToggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const handleCloseMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 ${darkMode ? 'bg-primary-900/95 backdrop-blur-sm' : 'bg-white/95 backdrop-blur-sm'} shadow-sm transition-colors duration-200`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Name */}
          <div className="flex-shrink-0">
            <Logo size="sm" />
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-1">
            {navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`
                  px-4 py-2 text-sm font-medium transition-colors rounded-md
                  ${
                    route === to
                      ? 'bg-primary-600 text-white'
                      : darkMode
                        ? 'text-gray-300 hover:text-white hover:bg-gray-800'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }
                `}
              >
                {label}
              </Link>
            ))}

            {/* Empty third column placeholder */}
            <div className="w-20" />

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition-all ${
                darkMode
                  ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              type="button"
              aria-label="Modo oscuro"
              aria-pressed={darkMode}
            >
              {darkMode ? (
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.343l-.707-.707M6.343 17.657l-.707-.707m12.728 0l-.707.707M6.343 6.343l-.707.707M12 12a3 3 0 100-6 3 3 0 000 6z"
                  />
                </svg>
              ) : (
                <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9 9 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={handleToggleMenu}
              className={`p-2 rounded-md transition-colors ${
                darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              type="button"
              aria-label="Menú"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              <svg aria-hidden="true" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div
          id="mobile-menu"
          hidden={!menuOpen}
          className={`md:hidden py-4 space-y-1 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}
        >
          {menuOpen &&
            navLinks.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                onClick={handleCloseMenu}
                className={`block w-full text-left px-4 py-2 rounded-md text-sm font-medium ${
                  route === to
                    ? 'bg-primary-600 text-white'
                    : darkMode
                      ? 'text-gray-300 hover:bg-gray-800'
                      : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {label}
              </Link>
            ))}
          {menuOpen && (
            <button
              type="button"
              onClick={() => {
                toggleDarkMode();
                handleCloseMenu();
              }}
              className={`flex items-center w-full text-left px-4 py-2 rounded-md text-sm font-medium ${
                darkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {darkMode ? (
                <>
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5 inline mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.343l-.707-.707M6.343 17.657l-.707-.707m12.728 0l-.707.707M6.343 6.343l-.707.707M12 12a3 3 0 100-6 3 3 0 000 6z"
                    />
                  </svg>{' '}
                  Modo Claro
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    className="w-5 h-5 inline mr-2"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9 9 0 008.354-5.646z"
                    />
                  </svg>{' '}
                  Modo Noche
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
