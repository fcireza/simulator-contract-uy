import { screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import App from '../App';
import { __resetBatch } from '../hooks/usePersistedState';

export type Mode = 'normal' | 'reverse';
export const MODES: Mode[] = ['normal', 'reverse'];

export const AMOUNT_LABEL = { normal: /Ingreso Mensual \(/, reverse: /Ingreso Neto Deseado \(/ };
export const RESULT_TITLE = { normal: 'Ingreso Neto Estimado', reverse: 'Ingreso Bruto Necesario' };

/** Fresh browser with a fixed date; the exchange rate request stays pending unless a test stubs it. */
export function setupBrowser(date = '2026-06-15T12:00:00') {
  __resetBatch();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(date));
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  window.scrollTo = vi.fn();
}

export function teardownBrowser() {
  vi.useRealTimers();
  vi.unstubAllGlobals();
}

export async function renderApp(mode: Mode = 'normal') {
  const user = userEvent.setup();
  const view = render(<App />);
  if (mode === 'reverse') await user.click(screen.getByRole('button', { name: 'Simulación Inversa' }));
  return { user, ...view };
}

export async function fill(user: UserEvent, label: RegExp | string, value: string) {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  if (value) await user.type(field, value);
}

export const rate = (user: UserEvent, value: string) => fill(user, /Tipo de Cambio/, value);
export const amount = (user: UserEvent, mode: Mode, value: string) => fill(user, AMOUNT_LABEL[mode], value);

export const calculate = (user: UserEvent) => user.click(screen.getByRole('button', { name: /^Calcular/ }));

export const openSection = (user: UserEvent, name: string) => user.click(screen.getByRole('button', { name }));

export async function chooseSas(user: UserEvent, { caja = false } = {}) {
  await user.selectOptions(screen.getByLabelText('Régimen Impositivo'), 'sas');
  if (caja) await user.click(screen.getByRole('switch', { name: 'Aporta a Caja Profesional' }));
}

export const showBreakdown = (user: UserEvent) =>
  user.click(screen.getByRole('button', { name: 'Ver desglose detallado' }));

export const text = () => document.body.textContent ?? '';
