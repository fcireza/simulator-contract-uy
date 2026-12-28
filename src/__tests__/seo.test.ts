// @vitest-environment node
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ROUTE_PATHS, ROUTES, canonicalUrl, getHeadTags, renderHead } from '../seo/routes';

const publicFile = (name: string) => readFileSync(new URL(`../../public/${name}`, import.meta.url), 'utf8');

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));

it('serves the prerendered pages at the published URLs', () => {
  // The build writes guia.html and acerca.html; links, canonicals and sitemap have no extension
  expect(vercel).toMatchObject({ cleanUrls: true, buildCommand: 'npm run build' });
});

describe('route metadata', () => {
  it('covers the three routes with unique title, description and canonical', () => {
    expect(ROUTE_PATHS).toEqual(['/', '/guia', '/acerca']);
    for (const values of [
      ROUTE_PATHS.map((path) => ROUTES[path].title),
      ROUTE_PATHS.map((path) => ROUTES[path].description),
      ROUTE_PATHS.map(canonicalUrl),
    ]) {
      expect(new Set(values).size).toBe(3);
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
