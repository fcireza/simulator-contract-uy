import Logo from '../ui/Logo';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import Link from '../../routing/Link';
import { useRoute } from '../../routing/router';
import { pathFor, ROUTES, type Page } from '../../seo/routes';

const TEXT = {
  es: {
    nav: 'Principal',
    links: [
      ['home', 'Simulador'],
      ['guide', 'Guía'],
    ],
    toLight: 'Cambiar a modo claro',
    toDark: 'Cambiar a modo oscuro',
  },
  en: {
    nav: 'Main',
    links: [
      ['home', 'Simulator'],
      ['guide', 'Guide'],
    ],
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
  },
} satisfies Record<string, { links: [Page, string][] } & Record<string, unknown>>;

/** The other language, named in itself */
const LANGUAGE = { es: 'Español', en: 'English' };

export default function Navbar() {
  const { darkMode, toggleDarkMode } = useDarkModeContext();
  const { page, locale } = ROUTES[useRoute()];
  const text = TEXT[locale];
  const other = locale === 'es' ? 'en' : 'es';

  return (
    <header className="mx-auto flex w-full max-w-[1160px] items-center gap-1 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-[18px]">
      <Logo />
      <nav aria-label={text.nav} className="ml-auto flex rounded-full bg-surface p-1">
        {text.links.map(([target, label]) => (
          <Link
            key={target}
            to={pathFor(target, locale)}
            className="flex min-h-11 items-center rounded-full px-[9px] text-sm aria-[current=page]:bg-raised aria-[current=page]:font-semibold sm:px-[18px] sm:text-[15px]"
          >
            {label}
          </Link>
        ))}
      </nav>
      {/* A page load, not a client navigation: the simulator starts again in the other format */}
      <a
        href={pathFor(page, other)}
        hrefLang={other}
        lang={other}
        aria-label={LANGUAGE[other]}
        className="grid size-11 shrink-0 place-items-center rounded-full bg-surface text-sm font-semibold hover:bg-raised"
      >
        {other.toUpperCase()}
      </a>
      <button
        type="button"
        onClick={toggleDarkMode}
        aria-label={darkMode ? text.toLight : text.toDark}
        className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-surface hover:bg-raised sm:size-[52px]"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-[22px] fill-none stroke-current stroke-2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {darkMode ? (
            <>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          ) : (
            <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z" />
          )}
        </svg>
      </button>
    </header>
  );
}
