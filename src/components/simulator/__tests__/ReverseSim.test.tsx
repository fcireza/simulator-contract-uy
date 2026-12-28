import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import {
  AMOUNT_LABEL,
  RESULT_TITLE,
  calculate,
  fill,
  renderApp,
  setupBrowser,
  teardownBrowser,
} from '../../../__tests__/helpers';
import { reverseCalculate } from '../../../utils/taxCalculator';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const field = () => screen.getByLabelText(AMOUNT_LABEL.reverse) as HTMLInputElement;
const show = (currency: string) => screen.getByRole('button', { name: `Mostrar en ${currency}` });
const conversionError = 'No se puede convertir a UYU: tipo de cambio inválido';
const requiredGross = () => {
  const { requiredGrossUyu } = reverseCalculate({
    targetNetUsd: 2000,
    exchangeRate: 40,
    clientType: 'exterior',
    regime: 'unipersonal',
    useAccountant: false,
    useEscribana: false,
    useFacturacion: false,
  });
  return `$${requiredGrossUyu.toLocaleString('es-UY')} UYU`;
};

describe('ReverseSim: currency display', () => {
  it('shows a numeric field with the label and amount of the active currency', async () => {
    const { user } = await renderApp('reverse');
    await fill(user, /Tipo de Cambio/, '40');
    expect(screen.getByText('Ingreso Neto Deseado (USD)')).toBeTruthy();
    expect(field().value).toBe('2000');
    expect(field().inputMode).toBe('numeric');

    await user.click(show('pesos uruguayos'));

    expect(screen.getByText('Ingreso Neto Deseado (UYU)')).toBeTruthy();
    expect(field().value).toBe('80000');
    expect(field().inputMode).toBe('numeric');
  });

  it('calculates with the typed dollars while showing pesos', async () => {
    const { user } = await renderApp('reverse');
    await fill(user, /Tipo de Cambio/, '40');
    await user.click(show('pesos uruguayos'));
    await calculate(user);

    expect(screen.getAllByText(requiredGross()).length).toBeGreaterThan(0);
  });

  it('says it cannot convert to pesos with an invalid rate, only in UYU', async () => {
    const { user } = await renderApp('reverse');
    await fill(user, /Tipo de Cambio/, '0');
    expect(screen.queryByText(conversionError)).toBeNull();

    await user.click(show('pesos uruguayos'));
    expect(screen.getByText(conversionError)).toBeTruthy();

    await user.click(show('dólares'));
    expect(screen.queryByText(conversionError)).toBeNull();
  });
});

describe('ReverseSim: validation and clearing', () => {
  it('clears the error once the target is fixed', async () => {
    const { user } = await renderApp('reverse');
    await fill(user, AMOUNT_LABEL.reverse, '');
    await calculate(user);
    expect(screen.getByRole('alert')).toBeTruthy();

    await fill(user, AMOUNT_LABEL.reverse, '3000');
    await calculate(user);

    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByText(RESULT_TITLE.reverse)).toBeTruthy();
  });

  it('"Limpiar datos guardados" restores the default target and drops the result', async () => {
    const { user } = await renderApp('reverse');
    await fill(user, AMOUNT_LABEL.reverse, '8000');
    await calculate(user);

    await user.click(screen.getByRole('button', { name: 'Limpiar datos guardados' }));

    expect(field().value).toBe('2000');
    expect(screen.queryByText(RESULT_TITLE.reverse)).toBeNull();
  });
});
