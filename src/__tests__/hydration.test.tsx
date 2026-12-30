import { readFileSync } from 'node:fs';
import { StrictMode, useEffect } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Analytics } from '@vercel/analytics/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { render } from '../entry-server';
import { TAX_YEAR } from '../data/taxParameters';
import usePersistedState from '../hooks/usePersistedState';
import { ROUTE_PATHS, type RoutePath } from '../seo/routes';
import { field, renderApp, setupBrowser, teardownBrowser } from './helpers';

const DARK_KEY = 'simulator-it-dark-mode';
const STORED = {
  'simulator-incomeUsd': '"7.500"',
  'simulator-regime': '"sas-sin-caja"',
  'simulator-useAccountant': 'true',
};

let root: Root | undefined;
let recoverable: unknown[];
let consoleError: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  setupBrowser();
  recoverable = [];
  consoleError = vi.spyOn(console, 'error');
});

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.body.innerHTML = '';
  vi.restoreAllMocks();
  teardownBrowser();
});

/** The prerendered page, as the browser receives it */
function serve(path: RoutePath) {
  window.history.replaceState(null, '', path);
  document.body.innerHTML = `<div id="root">${render(path)}</div>`;
  return document.getElementById('root')!;
}

async function hydrate(container: HTMLElement, path: RoutePath) {
  await act(async () => {
    root = hydrateRoot(
      container,
      <StrictMode>
        <App serverPath={path} />
        <Analytics />
      </StrictMode>,
      { onRecoverableError: (error) => recoverable.push(error) },
    );
  });
}

const expectNoHydrationError = () => {
  expect(recoverable).toEqual([]);
  expect(consoleError).not.toHaveBeenCalled();
};

const appRoot = () => document.querySelector('#root > div')!;

const store = (values: Record<string, string>) => {
  for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
};

/** The inline script that index.html runs right after #root */
function runThemeScript() {
  const html = readFileSync('index.html', 'utf8');
  const script = /<div id="root"><\/div>\s*<script>([\s\S]*?)<\/script>/.exec(html);
  expect(script).not.toBeNull();
  new Function(script![1])();
}

describe('hydration', () => {
  it.each(ROUTE_PATHS)('keeps the server nodes of %s without errors', async (path) => {
    const container = serve(path);
    const served = appRoot();

    await hydrate(container, path);

    expect(appRoot()).toBe(served);
    expectNoHydrationError();
  });

  it('applies the stored form values after hydration', async () => {
    store(STORED);
    const container = serve('/');
    expect(field('Monto por mes').value).toBe('3.000');

    await hydrate(container, '/');

    expect(field('Monto por mes').value).toBe('7.500');
    expect(field('Régimen').value).toBe('sas-sin-caja');
    expect(field('Contador').value).toBe('yes');
    expectNoHydrationError();
  });

  it('never writes a default over a stored value', async () => {
    store(STORED);
    const container = serve('/');
    const write = vi.spyOn(Storage.prototype, 'setItem');

    await hydrate(container, '/');
    await act(async () => root!.unmount());
    root = undefined;

    for (const [key, value] of Object.entries(STORED)) {
      const written = write.mock.calls.filter(([name]) => name === key).map(([, text]) => text);
      expect(written.filter((text) => text !== value)).toEqual([]);
      expect(localStorage.getItem(key)).toBe(value);
    }
  });

  it('queues no default that an early flush could write', async () => {
    vi.useFakeTimers();
    localStorage.setItem('simulator-probe', '"stored"');
    const Probe = () => <p>{usePersistedState('simulator-probe', 'default')[0]}</p>;
    // Flushes the pending writes before the render that reads storage
    const Flush = () => {
      useEffect(() => void vi.advanceTimersByTime(500), []);
      return null;
    };
    const tree = (
      <StrictMode>
        <Probe />
        <Flush />
      </StrictMode>
    );
    const container = document.body.appendChild(document.createElement('div'));
    container.innerHTML = renderToString(tree);

    await act(async () => {
      root = hydrateRoot(container, tree);
    });

    expect(container.textContent).toBe('stored');
    expect(localStorage.getItem('simulator-probe')).toBe('"stored"');
  });

  it('applies a stored light mode after hydration', async () => {
    localStorage.setItem(DARK_KEY, 'false');
    const container = serve('/');

    await hydrate(container, '/');

    expect(appRoot().classList.contains('dark')).toBe(false);
    expect(screen.getByRole('button', { name: 'Cambiar a modo oscuro' })).toBeTruthy();
    expect(localStorage.getItem(DARK_KEY)).toBe('false');
    expectNoHydrationError();
  });

  it('shows a stored light mode before hydration', async () => {
    localStorage.setItem(DARK_KEY, 'false');
    const container = serve('/');

    runThemeScript();
    expect(appRoot().classList.contains('dark')).toBe(false);
    await hydrate(container, '/');

    expect(appRoot().classList.contains('dark')).toBe(false);
    expectNoHydrationError();
  });

  it.each([null, 'true'])('leaves the served dark mode when %s is stored', (stored) => {
    if (stored) localStorage.setItem(DARK_KEY, stored);
    serve('/');

    runThemeScript();

    expect(appRoot().classList.contains('dark')).toBe(true);
  });

  it('hydrates in a later year and then shows the outdated values notice', async () => {
    vi.setSystemTime(new Date('2026-12-31T12:00:00'));
    const container = serve('/');
    expect(container.textContent).not.toContain(`Los valores usados son de ${TAX_YEAR}`);
    vi.setSystemTime(new Date('2027-03-01T12:00:00'));

    await hydrate(container, '/');

    expect(container.textContent).toContain(`Los valores usados son de ${TAX_YEAR}`);
    expectNoHydrationError();
  });
});

describe('entry point', () => {
  const start = async () => {
    vi.resetModules();
    await act(async () => {
      await import('../main');
    });
  };

  it('hydrates a prerendered page instead of replacing it', async () => {
    serve('/guia');
    const served = appRoot();

    await start();

    expect(appRoot()).toBe(served);
    expect(consoleError).not.toHaveBeenCalled();
  });

  it('renders into an empty root, as in development', async () => {
    document.body.innerHTML = '<div id="root"></div>';

    await start();

    expect(document.querySelector('#root h1')).not.toBeNull();
    expect(consoleError).not.toHaveBeenCalled();
  });
});

describe('structured data on client navigation', () => {
  const types = () =>
    [...document.head.querySelectorAll('script[type="application/ld+json"]')].flatMap((script) => {
      const data = JSON.parse(script.textContent!);
      return (data['@graph'] ?? [data]).map((item: { '@type': string }) => item['@type']);
    });

  it('follows the route', async () => {
    const user = userEvent.setup();
    await renderApp();
    expect(types()).toEqual(['WebSite', 'WebApplication']);

    await user.click(screen.getByRole('link', { name: 'Guía' }));
    expect(types()).toEqual(['Article']);

    await user.click(screen.getByRole('link', { name: 'Acerca' }));
    expect(types()).toEqual([]);

    await user.click(screen.getByRole('link', { name: 'Simulador' }));
    expect(types()).toEqual(['WebSite', 'WebApplication']);
  });
});
