import { render, screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { vi } from 'vitest';
import App from '../App';
import { __resetBatch } from '../hooks/usePersistedState';

export type Mode = 'normal' | 'reverse';
export const MODES: Mode[] = ['normal', 'reverse'];

export const LEAD_LABEL = { normal: 'Te quedan', reverse: 'Tenés que facturar' };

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
  Element.prototype.scrollIntoView = vi.fn();
}

export function teardownBrowser() {
  vi.useRealTimers();
  vi.unstubAllGlobals();
}

export const field = (label: string | RegExp) => screen.getByLabelText<HTMLInputElement & HTMLSelectElement>(label);
export const choose = (user: UserEvent, label: string, option: string) => user.selectOptions(field(label), option);

export async function renderApp(mode: Mode = 'normal') {
  const user = userEvent.setup();
  const view = render(<App />);
  if (mode === 'reverse') await choose(user, 'Qué sabés', 'Quiero cobrar');
  return { user, ...view };
}

export async function fill(user: UserEvent, label: RegExp | string, value: string) {
  await user.clear(field(label));
  if (value) await user.type(field(label), value);
}

export const rate = (user: UserEvent, value: string) => fill(user, '1 dólar = $', value);
export const amount = (user: UserEvent, value: string) => fill(user, 'Monto por mes', value);
export const inPesos = (user: UserEvent) => user.click(screen.getByRole('radio', { name: '$ pesos' }));
export const inDollars = (user: UserEvent) => user.click(screen.getByRole('radio', { name: 'US$ dólares' }));
export const openDetails = (user: UserEvent) => user.click(screen.getByText('Más detalles'));

export const receipt = () => screen.getByRole('region', { name: 'Tu recibo del mes' });
export const queryReceipt = () => screen.queryByRole('region', { name: 'Tu recibo del mes' });
/** Label and amount of one receipt line */
export const line = (label: string | RegExp) => within(receipt()).getByText(label).closest('li')!.textContent;
/** The big number of the receipt */
export const lead = (mode: Mode = 'normal') =>
  within(receipt()).getByText(LEAD_LABEL[mode]).nextElementSibling!.textContent;

export const uyu = (value: number) => `$ ${value.toLocaleString('es-UY')}`;
export const usd = (value: number) => `US$ ${value.toLocaleString('es-UY')}`;

export const text = () => document.body.textContent ?? '';
