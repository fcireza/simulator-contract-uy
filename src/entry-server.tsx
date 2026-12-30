/* eslint-disable react-refresh/only-export-components -- runs only at build time, never refreshed */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import type { RoutePath } from './seo/routes';

export { HTML_LANG, ROUTE_PATHS, ROUTES, renderHead } from './seo/routes';

export function render(path: RoutePath): string {
  return renderToString(
    <StrictMode>
      <App serverPath={path} />
      <Analytics />
    </StrictMode>,
  );
}
