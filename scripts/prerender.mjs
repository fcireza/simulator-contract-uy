import { mkdir, readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const { HTML_LANG, ROUTE_PATHS, ROUTES, render, renderHead } = await import('../node_modules/.prerender/entry-server.js');
const template = await readFile(new URL('index.html', dist), 'utf8');

const fill = (html, marker, content) => {
  if (!html.includes(marker)) throw new Error(`Missing ${marker} in dist/index.html`);
  return html.replace(marker, () => content);
};

for (const path of ROUTE_PATHS) {
  const lang = HTML_LANG[ROUTES[path].locale];
  const localized = fill(template, '<html lang="es-UY">', `<html lang="${lang}">`);
  const withHead = fill(localized, '<!--route-head-->', renderHead(path));
  const page = fill(withHead, '<div id="root"></div>', `<div id="root">${render(path)}</div>`);
  const file = new URL(path === '/' ? 'index.html' : `.${path}.html`, dist);
  await mkdir(new URL('./', file), { recursive: true });
  await writeFile(file, page);
}
