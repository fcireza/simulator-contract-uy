export const SITE_URL = 'https://simulator-contract-uy.vercel.app';
export const ROUTE_PATHS = ['/', '/guia', '/acerca'] as const;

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

export function renderHead(path: RoutePath): string {
  const tags = getHeadTags(path).map(({ tag, attributes }) => {
    const serialized = Object.entries(attributes).map(([name, value]) => `${name}="${escapeHtml(value)}"`);
    return `<${tag} ${serialized.join(' ')} />`;
  });
  return [`<title>${escapeHtml(ROUTES[path].title)}</title>`, ...tags].join('\n    ');
}

export function applyHead(path: RoutePath): void {
  document.title = ROUTES[path].title;

  for (const { tag, attributes } of getHeadTags(path)) {
    const identifier = Object.keys(attributes)[0];
    const selector = `${tag}[${identifier}="${attributes[identifier]}"]`;
    const element = document.head.querySelector(selector) ?? document.head.appendChild(document.createElement(tag));
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
  }
}
