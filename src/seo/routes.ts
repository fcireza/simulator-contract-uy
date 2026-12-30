export const SITE_URL = 'https://simulator-contract-uy.vercel.app';
export const ROUTE_PATHS = ['/', '/guia', '/acerca'] as const;

export const AUTHOR = { name: 'Federico Cireza', url: 'https://fcireza.vercel.app' };
/** Dates of the guide content. Update GUIDE_UPDATED and the sitemap when its texts or values change. */
export const GUIDE_PUBLISHED = '2026-05-07';
export const GUIDE_UPDATED = '2026-12-29';

export type RoutePath = (typeof ROUTE_PATHS)[number];

export const ROUTES: Record<RoutePath, { title: string; description: string }> = {
  '/': {
    title: 'Simulador para contractors IT en Uruguay: Unipersonal vs SAS',
    description:
      'Estimá tu ingreso neto como contractor IT en Uruguay y compará Unipersonal con SAS: IRPF, BPS, FONASA e IRAE. Gratis y orientativo, a confirmar con tu contador.',
  },
  '/guia': {
    title: 'Guía para contractors IT en Uruguay: Unipersonal o SAS',
    description:
      'Cómo tributa un contractor IT en Uruguay: regímenes Unipersonal y SAS, IRPF, BPS, FONASA, IVA y Fondo de Solidaridad. Información orientativa.',
  },
  '/acerca': {
    title: 'Acerca del simulador para contractors IT en Uruguay',
    description:
      'Qué calcula el simulador de ingreso neto para contractors IT en Uruguay, qué regímenes compara y por qué sus resultados son estimaciones.',
  },
};

const IMAGE_URL = `${SITE_URL}/og-image.png`;
const IMAGE_ALT = 'Contract Simulator: estimá tu ingreso neto como contractor IT en Uruguay';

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
  const { title, description } = ROUTES[path];
  const url = canonicalUrl(path);

  return [
    named('description', description),
    { key: 'canonical', tag: 'link', attributes: { rel: 'canonical', href: url } },
    property('og:type', 'website'),
    property('og:site_name', 'Contract Simulator'),
    property('og:locale', 'es_UY'),
    property('og:title', title),
    property('og:description', description),
    property('og:url', url),
    property('og:image', IMAGE_URL),
    property('og:image:width', '1200'),
    property('og:image:height', '630'),
    property('og:image:alt', IMAGE_ALT),
    named('twitter:card', 'summary_large_image'),
    named('twitter:title', title),
    named('twitter:description', description),
    named('twitter:image', IMAGE_URL),
    named('twitter:image:alt', IMAGE_ALT),
  ];
}

const escapeHtml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const JSON_LD_TYPE = 'application/ld+json';

/** schema.org data of a route, or null when it has none */
function getJsonLd(path: RoutePath): object | null {
  const url = canonicalUrl(path);
  const { title, description } = ROUTES[path];
  const author = { '@type': 'Person', ...AUTHOR };
  const shared = { url, image: IMAGE_URL, inLanguage: 'es-UY' };

  if (path === '/') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', name: 'Contract Simulator', url, inLanguage: 'es-UY' },
        {
          '@type': 'WebApplication',
          name: 'Contract Simulator',
          ...shared,
          description:
            'Simulador gratuito del ingreso neto de un contractor IT en Uruguay. Compara Unipersonal, SAS con Caja Profesional y SAS sin Caja con IRPF, BPS, FONASA e IRAE.',
          author: { ...author, sameAs: ['https://github.com/fcireza', 'https://linkedin.com/in/federico-cireza/'] },
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'Any',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'UYU' },
        },
      ],
    };
  }

  if (path === '/guia') {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      description,
      ...shared,
      mainEntityOfPage: url,
      datePublished: GUIDE_PUBLISHED,
      dateModified: GUIDE_UPDATED,
      author,
    };
  }

  return null;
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
