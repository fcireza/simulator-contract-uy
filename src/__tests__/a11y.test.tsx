import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { screen } from '@testing-library/react';
import { MODES, choose, field, renderApp, setupBrowser, teardownBrowser } from './helpers';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const labelled = (element: Element) =>
  (element as HTMLInputElement).labels?.length || element.getAttribute('aria-label');

describe.each(MODES)('accessibility of the form (%s mode)', (mode) => {
  it.each(['una unipersonal', 'una SAS sin Caja', 'una SAS con Caja'])('labels every field with %s', async (regime) => {
    const { user, container } = await renderApp(mode);
    await choose(user, 'Régimen', regime);
    for (const [label, option] of [
      ['Contador', 'Pago'],
      ['Facturación electrónica', 'Pago'],
    ]) {
      await choose(user, label, option);
    }
    if (regime !== 'una unipersonal') await choose(user, 'Escribana', 'Necesito');
    else await choose(user, 'Título universitario o terciario', 'Tengo');

    const fields = [...container.querySelectorAll('main input, main select')];
    expect(fields.length).toBeGreaterThan(10);
    expect(fields.filter((control) => !labelled(control))).toEqual([]);
  });

  it('has one h1', async () => {
    const { container } = await renderApp(mode);
    const headings = [...container.querySelectorAll('h1')];

    expect(headings.map((h1) => h1.textContent)).toEqual([
      'Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay',
    ]);
  });

  it('makes the rate tooltip reachable by keyboard', async () => {
    const { user } = await renderApp(mode);
    const trigger = screen.getByRole('button', { name: 'De dónde sale la cotización' });
    expect(screen.queryByRole('tooltip')).toBeNull();
    field('1 dólar = $').focus();
    await user.tab();

    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole('tooltip').id).toBe(trigger.getAttribute('aria-describedby'));
    expect(screen.getByRole('tooltip').textContent).toBe(
      'Es la cotización de referencia de ExchangeRate-API. Se actualiza una vez por día y la traemos cada vez que abrís la página. Si usás otra, escribila.',
    );
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('dark mode', () => {
  it('makes dark: styles follow the app toggle', () => {
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8');

    expect(css).toContain('@custom-variant dark (&:where(.dark, .dark *));');
  });
});
