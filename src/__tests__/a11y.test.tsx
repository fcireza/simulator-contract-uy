import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { screen, within } from '@testing-library/react';
import {
  MODES,
  RESULT_TITLE,
  calculate,
  chooseSas,
  openSection,
  renderApp,
  setupBrowser,
  showBreakdown,
  teardownBrowser,
} from './helpers';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const labelled = (element: Element) =>
  (element as HTMLInputElement).labels?.length || element.getAttribute('aria-label');

describe.each(MODES)('accessibility of the form (%s mode)', (mode) => {
  it('labels every field', async () => {
    const { user, container } = await renderApp(mode);
    await chooseSas(user);
    await openSection(user, 'Situación Familiar');
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Hijos a cargo' }));
    for (const name of ['Contador', 'Escribana (SAS)', 'Facturación']) {
      await user.click(screen.getByRole('checkbox', { name: `Servicio de ${name}` }));
    }

    const fields = [...container.querySelectorAll('form input, form select, select')];
    expect(fields.length).toBeGreaterThan(10);
    expect(fields.filter((field) => !labelled(field))).toEqual([]);
  });

  it('gives the Caja switch a name and a state', async () => {
    const { user } = await renderApp(mode);
    await chooseSas(user);
    const toggle = screen.getByRole('switch', { name: 'Aporta a Caja Profesional' });

    expect(toggle.getAttribute('aria-checked')).toBe('false');
    await user.click(toggle);
    expect(toggle.getAttribute('aria-checked')).toBe('true');
  });

  it('reports the state of accordions and toggles', async () => {
    const { user } = await renderApp(mode);
    await chooseSas(user);
    for (const name of ['Situación Familiar', 'Servicios y gastos']) {
      const button = screen.getByRole('button', { name });
      expect(button.getAttribute('aria-expanded')).toBe('false');
      await user.click(button);
      expect(button.getAttribute('aria-expanded')).toBe('true');
    }
    const total = screen.getByRole('button', { name: 'Total' });
    expect(total.getAttribute('aria-pressed')).toBe('false');
    await user.click(total);
    expect(total.getAttribute('aria-pressed')).toBe('true');
    const active = mode === 'normal' ? 'Simulación Normal' : 'Simulación Inversa';
    expect(screen.getByRole('button', { name: active }).getAttribute('aria-pressed')).toBe('true');
  });

  it('reports the state of the result accordions', async () => {
    const { user } = await renderApp(mode);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Contador' }));
    await calculate(user);
    const details = screen.getByRole('button', { name: 'Ver desglose detallado' });
    expect(details.getAttribute('aria-expanded')).toBe('false');
    await showBreakdown(user);
    expect(details.getAttribute('aria-expanded')).toBe('true');
    for (const name of [/^IRPF/, /^Gastos mensuales/]) {
      const button = screen.getByRole('button', { name });
      expect(button.getAttribute('aria-expanded')).toBe('false');
      await user.click(button);
      expect(button.getAttribute('aria-expanded')).toBe('true');
    }
  });

  it('moves focus and the view to the result after calculating', async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    const { user } = await renderApp(mode);
    await calculate(user);
    const result = screen.getByRole('region', { name: 'Resultado' });
    expect(document.activeElement).toBe(result);
    expect(scrollIntoView.mock.contexts).toEqual([result]);
    expect(within(result).getByText(RESULT_TITLE[mode])).toBeTruthy();
  });

  it('makes the rate tooltip reachable by keyboard', async () => {
    const { user } = await renderApp(mode);
    const trigger = screen.getByRole('button', { name: 'Información sobre el tipo de cambio' });
    screen.getByLabelText(/Tipo de Cambio/).focus();
    await user.tab({ shift: true });

    expect(document.activeElement).toBe(trigger);
    expect(screen.getByRole('tooltip').id).toBe(trigger.getAttribute('aria-describedby'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });
});

describe('dialogs', () => {
  it.each([
    ['Ver guía completa de impuestos →', /Guía de Impuestos/],
    ['Comparar regímenes impositivos', 'Comparación de Regímenes'],
  ])('"%s" traps focus, closes on Escape and restores focus', async (opener, name) => {
    const { user } = await renderApp();
    await calculate(user);
    const button = screen.getByRole('button', { name: opener });
    await user.click(button);
    const dialog = screen.getByRole('dialog', { name });

    for (let step = 0; step < 8; step++) {
      expect(dialog.contains(document.activeElement)).toBe(true);
      await user.tab();
    }
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    expect(dialog.contains(document.activeElement)).toBe(true);

    // A focused tooltip would take the first Escape
    screen.getByRole('button', { name: /^Cerrar/ }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it('closes a tooltip inside a dialog without closing the dialog', async () => {
    const { user } = await renderApp();
    await calculate(user);
    await user.click(screen.getByRole('button', { name: 'Ver guía completa de impuestos →' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'BPC' }));
    expect(dialog.getByRole('tooltip').textContent).toBe('Base de Prestaciones y Contribuciones');

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });
});

describe('dark mode', () => {
  it('makes dark: styles follow the app toggle, dialogs included', async () => {
    const css = readFileSync(resolve(__dirname, '../index.css'), 'utf8');
    expect(css).toContain('@custom-variant dark (&:where(.dark, .dark *));');

    const { user } = await renderApp();
    await calculate(user);
    await user.click(screen.getByRole('button', { name: 'Comparar regímenes impositivos' }));
    expect(screen.getByRole('dialog').closest('.dark')).not.toBeNull();
    await user.keyboard('{Escape}');

    await user.click(screen.getByRole('button', { name: 'Modo oscuro' }));
    expect(document.querySelector('.dark')).toBeNull();
  });
});
