import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import {
  AMOUNT_LABEL,
  calculate,
  fill,
  renderApp,
  setupBrowser,
  showBreakdown,
  teardownBrowser,
} from '../../../__tests__/helpers';
import { calculateNet, type TaxCalculationInput } from '../../../utils/taxCalculator';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const base: TaxCalculationInput = {
  incomeUsd: 3000,
  exchangeRate: 40,
  clientType: 'exterior',
  regime: 'unipersonal',
  useAccountant: false,
  useEscribana: false,
  useFacturacion: false,
};
const uyu = (value: number) => `$${value.toLocaleString('es-UY')} UYU`;
const field = (label: RegExp) => screen.getByLabelText(label) as HTMLInputElement;
const show = (currency: string) => screen.getByRole('button', { name: `Mostrar en ${currency}` });
const conversionError = 'No se puede convertir a UYU: tipo de cambio inválido';

describe('Inputs: BPC field', () => {
  it('is a numeric text field with the default as placeholder', async () => {
    await renderApp();
    const bpc = field(/BPC \(\$\)/);

    expect(bpc.placeholder).toBe('6864');
    expect(bpc.type).toBe('text');
    expect(bpc.inputMode).toBe('numeric');
  });

  it('calculates with a custom BPC', async () => {
    const { user } = await renderApp();
    await fill(user, /Tipo de Cambio/, '40');
    await fill(user, /BPC \(\$\)/, '7.000');
    await calculate(user);
    await showBreakdown(user);

    expect(screen.getByText(uyu(calculateNet({ ...base, bpc: 7000 }).netUyu))).toBeTruthy();
    expect(screen.getByText('$7.000 UYU')).toBeTruthy();
  });
});

describe('Inputs: currency display', () => {
  it('shows the amount and its label in the active currency', async () => {
    const { user } = await renderApp();
    await fill(user, /Tipo de Cambio/, '40');
    expect(screen.getByText('Ingreso Mensual (USD)')).toBeTruthy();
    expect(field(AMOUNT_LABEL.normal).value).toBe('3000');

    await user.click(show('pesos uruguayos'));

    expect(screen.getByText('Ingreso Mensual (UYU)')).toBeTruthy();
    expect(field(AMOUNT_LABEL.normal).value).toBe('120000');
  });

  it('calculates with the typed dollars while showing pesos', async () => {
    const { user } = await renderApp();
    await fill(user, /Tipo de Cambio/, '40');
    await user.click(show('pesos uruguayos'));
    await calculate(user);

    expect(screen.getByText(uyu(calculateNet(base).netUyu))).toBeTruthy();
  });

  it('says it cannot convert to pesos with an invalid rate, only in UYU', async () => {
    const { user } = await renderApp();
    await fill(user, /Tipo de Cambio/, '0');
    expect(screen.queryByText(conversionError)).toBeNull();

    await user.click(show('pesos uruguayos'));

    expect(screen.getByText(conversionError)).toBeTruthy();
  });
});

describe('Inputs: exchange rate sync', () => {
  it('calculates with the fetched rate without any interaction', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', () => new Promise((resolve) => (respond = resolve)));
    const { user } = await renderApp();
    await act(async () => respond({ ok: true, json: async () => ({ rates: { UYU: 41.5 } }) }));

    await calculate(user);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText(uyu(calculateNet({ ...base, exchangeRate: 41.5 }).netUyu))).toBeTruthy();
  });
});
