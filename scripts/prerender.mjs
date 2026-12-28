import { readFile, writeFile } from 'node:fs/promises';

const dist = new URL('../dist/', import.meta.url);
const { ROUTE_PATHS, render, renderHead } = await import('../node_modules/.prerender/entry-server.js');
const template = await readFile(new URL('index.html', dist), 'utf8');

const fill = (html, marker, content) => {
  if (!html.includes(marker)) throw new Error(`Missing ${marker} in dist/index.html`);
  return html.replace(marker, () => content);
};

for (const path of ROUTE_PATHS) {
  const withHead = fill(template, '<!--route-head-->', renderHead(path));
  const page = fill(withHead, '<div id="root"></div>', `<div id="root">${render(path)}</div>`);
  await writeFile(new URL(path === '/' ? 'index.html' : `.${path}.html`, dist), page);
}
