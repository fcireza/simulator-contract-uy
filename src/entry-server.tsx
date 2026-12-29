import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import type { RoutePath } from './seo/routes';

export { ROUTE_PATHS, renderHead } from './seo/routes';

export function render(path: RoutePath): string {
  return renderToString(
    <StrictMode>
      <App serverPath={path} />
    </StrictMode>,
  );
}
