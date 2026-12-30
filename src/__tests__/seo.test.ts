// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  AUTHOR,
  GUIDE_PUBLISHED,
  GUIDE_UPDATED,
  ROUTE_PATHS,
  ROUTES,
  canonicalUrl,
  TOPICS_PUBLISHED,
  getHeadTags,
  pathFor,
  renderHead,
  type RoutePath,
} from '../seo/routes';

const publicFile = (name: string) => readFileSync(new URL(`../../public/${name}`, import.meta.url), 'utf8');

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));

it('serves the prerendered pages at the published URLs', () => {
  // The build writes guia.html and acerca.html; links, canonicals and sitemap have no extension
  expect(vercel).toMatchObject({ cleanUrls: true, buildCommand: 'npm run build' });
});

it('redirects trailing slashes and caches the hashed assets for a year', () => {
  expect(vercel.trailingSlash).toBe(false);
  expect(vercel.headers).toEqual([
    { source: '/assets/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
  ]);
});

it('dates the guide and topic pages in the sitemap, with the date of their content', () => {
  const entries = [...publicFile('sitemap.xml').matchAll(/<url>(.*?)<\/url>/g)].map((match) => match[1]);

  expect(entries.filter((entry) => entry.includes('<lastmod>'))).toEqual([
    ...(
      [
        '/guia',
        '/unipersonal-vs-sas',
        '/irpf-para-contractors',
        '/en/guide',
        '/en/unipersonal-vs-sas',
        '/en/irpf-for-contractors',
      ] as const
    ).map((path) => `<loc>${canonicalUrl(path)}</loc><lastmod>${GUIDE_UPDATED}</lastmod>`),
  ]);
});

describe('structured data', () => {
  const scripts = (path: RoutePath) =>
    [...renderHead(path).matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((match) =>
      JSON.parse(match[1]),
    );

  it('describes the site and the application on the home page', () => {
    const [data, ...rest] = scripts('/');

    expect(rest).toEqual([]);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@graph']).toMatchObject([
      { '@type': 'WebSite', url: canonicalUrl('/') },
      { '@type': 'WebApplication', url: canonicalUrl('/'), author: AUTHOR },
    ]);
  });

  it('describes the guide as an article', () => {
    const [data, ...rest] = scripts('/guia');

    expect(rest).toEqual([]);
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Article',
      mainEntityOfPage: canonicalUrl('/guia'),
      datePublished: GUIDE_PUBLISHED,
      dateModified: GUIDE_UPDATED,
      author: { '@type': 'Person', ...AUTHOR },
    });
  });

  it('adds none to the about page', () => {
    expect(scripts('/acerca')).toEqual([]);
  });

  it('cannot be closed by its own values', () => {
    const original = ROUTES['/guia'].title;
    ROUTES['/guia'].title = '</script><b>';

    const [data] = scripts('/guia');

    ROUTES['/guia'].title = original;
    expect(data.headline).toBe('</script><b>');
  });

  it('is not repeated in index.html', () => {
    expect(readFileSync('index.html', 'utf8')).not.toContain('application/ld+json');
  });
});

describe('route metadata', () => {
  it('covers the ten routes with unique title, description and canonical', () => {
    expect(ROUTE_PATHS).toEqual([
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
    ]);
    for (const values of [
      ROUTE_PATHS.map((path) => ROUTES[path].title),
      ROUTE_PATHS.map((path) => ROUTES[path].description),
      ROUTE_PATHS.map(canonicalUrl),
    ]) {
      expect(new Set(values).size).toBe(10);
    }
    for (const path of ROUTE_PATHS) expect(ROUTES[path].title).not.toMatch(/20\d\d/);
  });

  it.each(ROUTE_PATHS)('renders Open Graph and Twitter tags for %s', (path) => {
    const head = renderHead(path);

    expect(head).toContain(`<title>${ROUTES[path].title}</title>`);
    expect(head).toContain(`<link rel="canonical" href="${canonicalUrl(path)}" />`);
    expect(head).toContain(`<meta property="og:url" content="${canonicalUrl(path)}" />`);
    expect(head).toContain(
      '<meta property="og:image" content="https://simulator-contract-uy.vercel.app/og-image.png" />',
    );
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(getHeadTags(path).map((tag) => tag.key)).toContain('description');
  });

  it('escapes values put into HTML', () => {
    const original = ROUTES['/'].title;
    ROUTES['/'].title = 'A "<b>" & B';

    expect(renderHead('/')).toContain('<title>A &quot;&lt;b&gt;&quot; &amp; B</title>');

    ROUTES['/'].title = original;
  });

  it('lists exactly the canonical URLs in the sitemap', () => {
    const urls = [...publicFile('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

    expect(urls).toEqual(ROUTE_PATHS.map(canonicalUrl));
    expect(publicFile('robots.txt')).toContain('Sitemap: https://simulator-contract-uy.vercel.app/sitemap.xml');
  });
});

describe('languages (S4)', () => {
  const alternates = (path: RoutePath) =>
    Object.fromEntries(
      getHeadTags(path)
        .filter((tag) => tag.attributes.rel === 'alternate')
        .map((tag) => [tag.attributes.hreflang, tag.attributes.href]),
    );

  it.each(ROUTE_PATHS)('pairs %s with the same page in both languages, reciprocally', (path) => {
    const { page, locale } = ROUTES[path];
    const links = alternates(path);

    expect(links).toEqual({
      es: canonicalUrl(pathFor(page, 'es')),
      en: canonicalUrl(pathFor(page, 'en')),
      'x-default': canonicalUrl(pathFor(page, 'es')),
    });
    expect(links[locale]).toBe(canonicalUrl(path));
    expect(alternates(pathFor(page, locale === 'es' ? 'en' : 'es'))).toEqual(links);
    expect(renderHead(path)).toContain(`<link hreflang="en" rel="alternate" href="${links.en}" />`);
  });

  it.each(ROUTE_PATHS)('declares the language of %s', (path) => {
    const english = path === '/en' || path.startsWith('/en/');
    const head = renderHead(path);

    expect(ROUTES[path].locale).toBe(english ? 'en' : 'es');
    expect(head).toContain(`<meta property="og:locale" content="${english ? 'en_US' : 'es_UY'}" />`);
    if (head.includes('ld+json')) expect(head).toContain(`"inLanguage":"${english ? 'en' : 'es-UY'}"`);
  });

  it.each([
    ['/unipersonal-vs-sas', TOPICS_PUBLISHED],
    ['/irpf-para-contractors', TOPICS_PUBLISHED],
    ['/en/guide', TOPICS_PUBLISHED],
    ['/en/unipersonal-vs-sas', TOPICS_PUBLISHED],
    ['/en/irpf-for-contractors', TOPICS_PUBLISHED],
  ] as const)('describes %s as an article', (path, published) => {
    const [, json] = /<script type="application\/ld\+json">(.*?)<\/script>/.exec(renderHead(path))!;

    expect(published).toBe('2026-12-30');
    expect(JSON.parse(json)).toMatchObject({
      '@type': 'Article',
      mainEntityOfPage: canonicalUrl(path),
      headline: ROUTES[path].title,
      datePublished: published,
      dateModified: GUIDE_UPDATED,
    });
  });

  it('describes the English home as site and application, and nothing on the English about page', () => {
    expect(renderHead('/en')).toContain('"@type":"WebApplication"');
    expect(renderHead('/en/about')).not.toContain('ld+json');
  });
});
