import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import App from './App';
import { toRoutePath } from './routing/router';
import './index.css';

const root = document.getElementById('root')!;
// The same tree as entry-server renders, or the ids of useId differ
const app = (
  <StrictMode>
    <App serverPath={toRoutePath(window.location.pathname)} />
    <Analytics />
  </StrictMode>
);

// Only the built pages come prerendered; `npm run dev` serves an empty root
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
