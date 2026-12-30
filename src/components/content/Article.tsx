import NewTab from '../ui/NewTab';
import Link from '../../routing/Link';
import { useLocale } from '../../routing/router';
import { AUTHOR, GUIDE_UPDATED, pathFor } from '../../seo/routes';
import { TAX_YEAR } from '../../data/taxParameters';
import type { SourceLink } from '../../data/guideData';
import { IconWarning } from './IconWarning';

const textLink = 'inline-flex min-h-11 items-center underline underline-offset-4';
const external = { target: '_blank', rel: 'noopener noreferrer' };

// Not Intl: server and browser could format differently and break hydration
const MONTHS = {
  es: [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'setiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};
const [year, month, day] = GUIDE_UPDATED.split('-').map(Number);

const TEXT = {
  es: {
    by: 'Por',
    updated: 'Actualizado el',
    date: `${day} de ${MONTHS.es[month - 1]} de ${year}`,
    values: `valores de ${TAX_YEAR}`,
    simulator: 'Ir al simulador',
    source: 'Fuente:',
    noteTitle: 'Nota Importante',
  },
  en: {
    by: 'By',
    updated: 'Updated on',
    date: `${MONTHS.en[month - 1]} ${day}, ${year}`,
    values: `${TAX_YEAR} values`,
    simulator: 'Go to the simulator',
    source: 'Source:',
    noteTitle: 'Important Note',
  },
};

const DISCLAIMER = {
  es: {
    guide: 'Esta guía es solo informativa',
    page: 'Esta página es solo informativa',
    rest: ' y no sustituye el asesoramiento fiscal profesional. Los valores y reglas pueden cambiar. Consultá siempre con un contador habilitado.',
  },
  en: {
    guide: 'This guide is for information only',
    page: 'This page is for information only',
    rest: ' and does not replace professional tax advice. Values and rules can change. Always check with a qualified accountant.',
  },
};

/** Author, date and link to the simulator, under the title of an article */
export function Byline() {
  const locale = useLocale();
  const text = TEXT[locale];

  return (
    <>
      <p className="mt-3 text-sm">
        {text.by}{' '}
        <a href={AUTHOR.url} {...external} className={textLink}>
          {AUTHOR.name}
          <NewTab />
        </a>{' '}
        · {text.updated} <time dateTime={GUIDE_UPDATED}>{text.date}</time> · {text.values}
      </p>
      <Link to={pathFor('home', locale)} className={`${textLink} text-sm font-semibold text-key`}>
        {text.simulator}
      </Link>
    </>
  );
}

export function Sources({ links }: { links: SourceLink[] }) {
  return (
    <div className="border-t border-line pt-3 text-xs">
      <span>{TEXT[useLocale()].source}</span>
      <ul>
        {links.map(({ label, url }) => (
          <li key={url}>
            <a href={url} {...external} className={textLink}>
              {label}
              <NewTab />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Disclaimer({ subject }: { subject: 'guide' | 'page' }) {
  const locale = useLocale();
  // A topic page has no h2 that this note could be under
  const Heading = subject === 'guide' ? 'h3' : 'h2';

  return (
    <div className="mt-10 rounded-2xl border-l-4 border-key bg-surface p-6">
      <Heading className="mb-2 flex items-center gap-2 font-round font-semibold text-ink">
        <IconWarning />
        {TEXT[locale].noteTitle}
      </Heading>
      <p className="text-sm">
        {DISCLAIMER[locale][subject]}
        {DISCLAIMER[locale].rest}
      </p>
    </div>
  );
}

export function DataTable({ label, headers, rows }: { label: string; headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-raised">
            {headers.map((header) => (
              <th key={header} className="border-b border-line px-4 py-3 text-left font-semibold text-ink">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((value, column) => (
                <td key={headers[column]} className="border-b border-line px-4 py-3">
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
