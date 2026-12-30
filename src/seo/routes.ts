export const SITE_URL = 'https://simulator-contract-uy.vercel.app';
export const ROUTE_PATHS = [
  '/',
  '/guia',
  '/unipersonal-vs-sas',
  '/irpf-para-contractors',
  '/acerca',
  '/en',
  '/en/guide',
  '/en/unipersonal-vs-sas',
  '/en/irpf-for-contractors',
  '/en/about',
] as const;

export const AUTHOR = { name: 'Federico Cireza', url: 'https://fcireza.vercel.app' };
/** Dates of the guide content. Update GUIDE_UPDATED and the sitemap when its texts or values change. */
export const GUIDE_PUBLISHED = '2026-05-07';
export const GUIDE_UPDATED = '2026-12-30';
/** The topic pages and the English articles */
export const TOPICS_PUBLISHED = '2026-12-30';

export type RoutePath = (typeof ROUTE_PATHS)[number];
export type Locale = 'es' | 'en';
export type Page = 'home' | 'guide' | 'structures' | 'irpf' | 'about';

export const HTML_LANG: Record<Locale, string> = { es: 'es-UY', en: 'en' };
const OG_LOCALE: Record<Locale, string> = { es: 'es_UY', en: 'en_US' };

interface Route {
  page: Page;
  locale: Locale;
  title: string;
  description: string;
}

export const ROUTES: Record<RoutePath, Route> = {
  '/': {
    page: 'home',
    locale: 'es',
    title: 'Calculadora de ingreso neto para contractors IT en Uruguay',
    description:
      'Estimá tu ingreso neto como contractor IT en Uruguay y compará Unipersonal con SAS: IRPF, BPS, FONASA e IRAE. Gratis y orientativo, a confirmar con tu contador.',
  },
  '/guia': {
    page: 'guide',
    locale: 'es',
    title: 'Guía para contractors IT en Uruguay: Unipersonal o SAS',
    description:
      'Cómo tributa un contractor IT en Uruguay: regímenes Unipersonal y SAS, IRPF, BPS, FONASA, IVA y Fondo de Solidaridad. Información orientativa.',
  },
  '/unipersonal-vs-sas': {
    page: 'structures',
    locale: 'es',
    title: 'Unipersonal o SAS para contractors IT en Uruguay',
    description:
      'Comparación entre Unipersonal, SAS con Caja y SAS sin Caja para contractors IT en Uruguay: neto por ingreso, qué paga cada una y qué consultar.',
  },
  '/irpf-para-contractors': {
    page: 'irpf',
    locale: 'es',
    title: 'IRPF para contractors IT en Uruguay',
    description:
      'Quién paga IRPF, sobre qué base, con qué tramos y deducciones, y un ejemplo paso a paso para contractors IT en Uruguay. Información orientativa.',
  },
  '/acerca': {
    page: 'about',
    locale: 'es',
    title: 'Acerca del simulador para contractors IT en Uruguay',
    description:
      'Qué calcula el simulador de ingreso neto para contractors IT en Uruguay, qué regímenes compara y por qué sus resultados son estimaciones.',
  },
  '/en': {
    page: 'home',
    locale: 'en',
    title: 'Net income calculator for IT contractors in Uruguay',
    description:
      'Estimate your net income as an IT contractor in Uruguay and compare Unipersonal with SAS: IRPF, BPS, FONASA and IRAE. Free estimate, confirm with an accountant.',
  },
  '/en/guide': {
    page: 'guide',
    locale: 'en',
    title: 'Guide for IT contractors in Uruguay: Unipersonal or SAS',
    description:
      'How an IT contractor is taxed in Uruguay: Unipersonal and SAS regimes, IRPF, BPS, FONASA, VAT and Fondo de Solidaridad. For information only.',
  },
  '/en/unipersonal-vs-sas': {
    page: 'structures',
    locale: 'en',
    title: 'Unipersonal vs SAS for IT contractors in Uruguay',
    description:
      'Unipersonal, SAS with Caja and SAS without Caja compared for IT contractors in Uruguay: net by income, what each one pays and what to ask.',
  },
  '/en/irpf-for-contractors': {
    page: 'irpf',
    locale: 'en',
    title: 'IRPF for IT contractors in Uruguay',
    description:
      'Who pays IRPF (personal income tax), on what base, with which brackets and deductions, and a step-by-step example for IT contractors in Uruguay.',
  },
  '/en/about': {
    page: 'about',
    locale: 'en',
    title: 'About the simulator for IT contractors in Uruguay',
    description:
      'What the net income simulator for IT contractors in Uruguay calculates, which regimes it compares and why its results are estimates.',
  },
};

export const pathFor = (page: Page, locale: Locale): RoutePath =>
  ROUTE_PATHS.find((path) => ROUTES[path].page === page && ROUTES[path].locale === locale)!;

const IMAGE_URL = `${SITE_URL}/og-image.png`;
const IMAGE_ALT: Record<Locale, string> = {
  es: 'Contract Simulator: estimá tu ingreso neto como contractor IT en Uruguay',
  en: 'Contract Simulator: estimate your net income as an IT contractor in Uruguay',
};

export function canonicalUrl(path: RoutePath): string {
  return `${SITE_URL}${path}`;
}

interface HeadTag {
  key: string;
  tag: 'meta' | 'link';
  attributes: Record<string, string>;
}

const named = (name: string, content: string): HeadTag => ({
  key: name,
  tag: 'meta',
  attributes: { name, content },
});

const property = (name: string, content: string): HeadTag => ({
  key: name,
  tag: 'meta',
  attributes: { property: name, content },
});

export function getHeadTags(path: RoutePath): HeadTag[] {
  const { page, locale, title, description } = ROUTES[path];
  const url = canonicalUrl(path);
  // `hreflang` goes first: applyHead finds a tag by its first attribute
  const alternates = [
    ['es', 'es'],
    ['en', 'en'],
    ['x-default', 'es'],
  ].map(([hreflang, language]): HeadTag => ({
    key: `alternate-${hreflang}`,
    tag: 'link',
    attributes: { hreflang, rel: 'alternate', href: canonicalUrl(pathFor(page, language as Locale)) },
  }));

  return [
    named('description', description),
    { key: 'canonical', tag: 'link', attributes: { rel: 'canonical', href: url } },
    ...alternates,
    property('og:type', 'website'),
    property('og:site_name', 'Contract Simulator'),
    property('og:locale', OG_LOCALE[locale]),
    property('og:title', title),
    property('og:description', description),
    property('og:url', url),
    property('og:image', IMAGE_URL),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', IMAGE_ALT[locale]),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', title),
    named('twitter:description', description),
    named('twitter:image', IMAGE_URL),
    named('twitter:image:alt', IMAGE_ALT[locale]),
  ];
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const JSON_LD_TYPE = 'application/ld+json';

const APP_DESCRIPTION: Record<Locale, string> = {
  es: 'Simulador gratuito del ingreso neto de un contractor IT en Uruguay. Compara Unipersonal, SAS con Caja Profesional y SAS sin Caja con IRPF, BPS, FONASA e IRAE.',
  en: 'Free net income simulator for an IT contractor in Uruguay. Compares Unipersonal, SAS with Caja Profesional and SAS without Caja with IRPF, BPS, FONASA and IRAE.',
};

/** schema.org data of a route, or null when it has none */
function getJsonLd(path: RoutePath): object | null {
  const url = canonicalUrl(path);
  const { page, locale, title, description } = ROUTES[path];
  const author = { '@type': 'Person', ...AUTHOR };
  const inLanguage = HTML_LANG[locale];
  const shared = { url, image: IMAGE_URL, inLanguage };

  if (page === 'home') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', name: 'Contract Simulator', url, inLanguage },
        {
          '@type': 'WebApplication',
          name: 'Contract Simulator',
          ...shared,
          description: APP_DESCRIPTION[locale],
          author: { ...author, sameAs: ['https://github.com/fcireza', 'https://linkedin.com/in/federico-cireza/'] },
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'UYU' },
        },
      ],
    };
  }

  if (page === 'about') return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    ...shared,
    mainEntityOfPage: url,
    datePublished: path === '/guia' ? GUIDE_PUBLISHED : TOPICS_PUBLISHED,
    dateModified: GUIDE_UPDATED,
    author,
  };
}

export function renderHead(path: RoutePath): string {
  const tags = getHeadTags(path).map(({ tag, attributes }) => {
    const serialized = Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`);
    return `<${tag} ${serialized.join(' ')} />`;
  });
  const head = [`<title>${escapeHtml(ROUTES[path].title)}</title>`, ...tags];
  const data = getJsonLd(path);
  // Escaping `<` keeps a value from closing the script element
  if (data) head.push(`<script type="${JSON_LD_TYPE}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`);
  return head.join('\n    ');
}

export function applyHead(path: RoutePath): void {
  document.title = ROUTES[path].title;
  document.documentElement.lang = HTML_LANG[ROUTES[path].locale];

  for (const { tag, attributes } of getHeadTags(path)) {
    const identifier = Object.keys(attributes)[0];
    const selector = `${tag}[${identifier}="${attributes[identifier]}"]`;
    const element = document.head.querySelector(selector) ?? document.head.appendChild(document.createElement(tag));
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  }

  const data = getJsonLd(path);
  let script = document.head.querySelector(`script[type="${JSON_LD_TYPE}"]`);
  if (!data) return script?.remove();
  if (!script) {
    script = document.head.appendChild(document.createElement('script'));
    script.setAttribute('type', JSON_LD_TYPE);
  }
  script.textContent = JSON.stringify(data);
}
