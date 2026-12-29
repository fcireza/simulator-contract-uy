import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { calculateNet, reverseCalculate, type TaxCalculationInput } from '../utils/taxCalculator';
import {
  MODES,
  amount,
  choose,
  field,
  fill,
  inDollars,
  inPesos,
  lead,
  openDetails,
  queryReceipt,
  rate,
  receipt,
  renderApp,
  setupBrowser,
  teardownBrowser,
  text,
  usd,
  uyu,
} from './helpers';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const base: Omit<TaxCalculationInput, 'incomeUsd'> = {
  exchangeRate: 40,
  clientType: 'exterior',
  regime: 'unipersonal',
  useAccountant: false,
  useEscribana: false,
  useFacturacion: false,
};
/** The big number in pesos the engine gives for the default amounts or the given one */
const expected = (mode: 'normal' | 'reverse', input = base, value?: number) =>
  uyu(
    mode === 'normal'
      ? calculateNet({ ...input, incomeUsd: value ?? 3000 }).netUyu
      : reverseCalculate({ ...input, targetNetUsd: value ?? 2000 }).requiredGrossUyu,
  );
const errorOf = (label: string) => {
  const control = field(label);
  expect(control.getAttribute('aria-invalid')).toBe('true');
  const message = document.getElementById(control.getAttribute('aria-describedby')!)!;
  expect(message.getAttribute('role')).toBe('alert');
  return message.textContent;
};
const details = () => screen.getByText('Más detalles').closest('details')!;

async function pesosAt40(user: UserEvent) {
  await inPesos(user);
  await rate(user, '40');
}

describe.each(MODES)('forms (%s mode)', (mode) => {
  it('updates the receipt while typing, without a button', async () => {
    const { user } = await renderApp(mode);
    await pesosAt40(user);
    expect(screen.queryByRole('button', { name: /Calcular/ })).toBeNull();

    await amount(user, '200.000');

    expect(lead(mode)).toBe(expected(mode, base, 5000));
  });

  it('reads es-UY thousands separators', async () => {
    const { user } = await renderApp(mode);
    await pesosAt40(user);
    await inDollars(user);
    await amount(user, '5.000');
    await inPesos(user);

    expect(lead(mode)).toBe(expected(mode, base, 5000));
  });

  it('converts a UYU amount with the rate in the form, without rounding through whole dollars', async () => {
    const { user } = await renderApp(mode);
    await inPesos(user);
    await rate(user, '43');
    await amount(user, '100.000');

    expect(lead(mode)).toBe(expected(mode, { ...base, exchangeRate: 43 }, 100000 / 43));
    expect(field('Monto por mes').value).toBe('100.000');
  });

  it.each(['US$ dólares', '$ pesos'])('shows an error instead of a receipt for an empty amount in %s', async (name) => {
    const { user } = await renderApp(mode);
    await user.click(screen.getByRole('radio', { name }));
    await amount(user, '');

    expect(errorOf('Monto por mes')).toBe('Ingresá un monto mayor que cero');
    expect(queryReceipt()).toBeNull();
    expect(screen.queryByRole('region', { name: 'Probá otros caminos' })).toBeNull();

    await amount(user, '10');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(receipt()).toBeTruthy();
  });

  it.each([
    ['1 dólar = $', '0', false],
    ['1 dólar = $', '', false],
    ['1 dólar = $', '-40', false],
    ['1 dólar = $', '1.234,56', false],
    ['Costo mensual del contador, en pesos', '', false],
    ['Costo mensual del contador, en pesos', '-5000', false],
    ['Valor de la BPC, en pesos', '0', true],
    ['Valor de la BPC, en pesos', 'abc', true],
    ['Costo mensual de facturación, en pesos', 'abc', true],
  ])('shows an error instead of a receipt for %s = %j', async (label, value, inside) => {
    const { user } = await renderApp(mode);
    await choose(user, 'Contador', 'Pago');
    await choose(user, 'Facturación electrónica', 'Pago');
    await fill(user, label, value);

    expect(errorOf(label)).toMatch(/Ingresá/);
    expect(text()).not.toContain('NaN');
    expect(queryReceipt()).toBeNull();
    expect(details().open).toBe(inside);
  });

  it('opens the details for an invalid stored value and keeps them open while it is corrected', async () => {
    localStorage.setItem('simulator-bpc', '"abc"');
    const { user } = await renderApp(mode);
    expect(details().open).toBe(true);

    await user.click(screen.getByText('Más detalles'));
    await waitFor(() => expect(details().open).toBe(true));
    await fill(user, 'Valor de la BPC, en pesos', '7000');

    expect(details().open).toBe(true);
    expect(receipt()).toBeTruthy();
  });

  it.each(['1949', '2027'])('rejects the graduation year %s', async (year) => {
    const { user } = await renderApp(mode);
    await choose(user, 'Título universitario o terciario', 'Tengo');
    await fill(user, 'Año de egreso', year);

    expect(errorOf('Año de egreso')).toBe('Ingresá un año entre 1950 y 2026');
    expect(queryReceipt()).toBeNull();
  });

  it('flags an invalid stored children count', async () => {
    localStorage.setItem('simulator-family', JSON.stringify({ childrenCount: '99' }));
    await renderApp(mode);

    expect(errorOf('Hijos a cargo')).toBe('Ingresá una cantidad entre 0 y 20');
    expect(queryReceipt()).toBeNull();
  });

  it('follows the fetched rate, says where it comes from and updates the receipt', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', () => new Promise((resolve) => (respond = resolve)));
    const { user } = await renderApp(mode);
    await inPesos(user);
    expect(field('1 dólar = $').value).toBe('39,5');
    expect(screen.queryByText('cotización de hoy')).toBeNull();

    await act(async () => respond({ ok: true, json: async () => ({ rates: { UYU: 41.42 } }) }));

    await waitFor(() => expect(field('1 dólar = $').value).toBe('41,42'));
    expect(screen.getByText('cotización de hoy')).toBeTruthy();
    expect(lead(mode)).toBe(expected(mode, { ...base, exchangeRate: 41.42 }));
  });

  it('keeps an edited rate when the fetch answers later, and can go back', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', () => new Promise((resolve) => (respond = resolve)));
    const { user } = await renderApp(mode);
    await rate(user, '45');

    await act(async () => respond({ ok: true, json: async () => ({ rates: { UYU: 41.42 } }) }));

    expect(field('1 dólar = $').value).toBe('45');
    expect(screen.queryByText('cotización de hoy')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'volver a 41,42' }));
    expect(field('1 dólar = $').value).toBe('41,42');
    expect(screen.getByText('cotización de hoy')).toBeTruthy();
  });

  it('says when the fetch failed and the default rate is used', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    await renderApp(mode);

    await waitFor(() => expect(text()).toContain('No se pudo obtener la cotización: usamos 39,5 por defecto.'));
    expect(screen.queryByText('cotización de hoy')).toBeNull();
  });

  it.each(['39,125', '39.125'])('reads the rate "%s" as a decimal, never as thousands', async (typed) => {
    const { user } = await renderApp(mode);
    await inPesos(user);
    await rate(user, typed);

    expect(lead(mode)).toBe(expected(mode, { ...base, exchangeRate: 39.125 }));
  });

  it('does not charge or check the escribana chosen for a SAS once back in Unipersonal', async () => {
    const { user } = await renderApp(mode);
    await pesosAt40(user);
    await choose(user, 'Régimen', 'una SAS sin Caja');
    await choose(user, 'Escribana', 'Necesito');
    await fill(user, 'Costo único de la escribana, en pesos', 'abc');
    await choose(user, 'Régimen', 'una unipersonal');

    expect(lead(mode)).toBe(expected(mode));
    expect(text()).not.toContain('una sola vez.');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('says that pesos cannot be shown as dollars without a valid rate', async () => {
    const { user } = await renderApp(mode);
    await inPesos(user);
    await amount(user, '120000');
    await rate(user, '');
    await inDollars(user);

    expect(errorOf('Monto por mes')).toBe('No se puede convertir a USD: tipo de cambio inválido');
  });
});

describe('reverse results', () => {
  it('leaves the escribana out of the required billing', async () => {
    const { user } = await renderApp('reverse');
    await pesosAt40(user);
    await choose(user, 'Régimen', 'una SAS sin Caja');
    await choose(user, 'Escribana', 'Necesito');

    expect(lead('reverse')).toBe(expected('reverse', { ...base, regime: 'sas-sin-caja' }));
    expect(receipt().textContent).toContain('Aparte, la escribana: $ 8.000, una sola vez.');
  });

  it('applies the BPS category, other FONASA coverage and career duration', async () => {
    const { user } = await renderApp('reverse');
    await pesosAt40(user);
    await choose(user, 'Categoría de BPS', '15');
    await choose(user, 'Otra cobertura de FONASA', 'Ya tengo');
    await choose(user, 'Título universitario o terciario', 'Tengo');
    await fill(user, 'Año de egreso', '2015');
    await choose(user, 'Duración de la carrera', 'de menos de 4 años');
    await amount(user, '200000');

    const { requiredGrossUyu } = reverseCalculate({
      ...base,
      targetNetUsd: 5000,
      bpsCategoryBfc: 15,
      hasOtherFonasaCoverage: true,
      family: {
        hasSpouse: false,
        childrenCount: 0,
        disabledChildrenCount: 0,
        graduationYear: 2015,
        careerDuration: 'under4',
      },
    });
    expect(lead('reverse')).toBe(uyu(requiredGrossUyu));
  });

  it('shows the required billing in dollars with the edited rate', async () => {
    const { user } = await renderApp('reverse');
    await rate(user, '45');
    await choose(user, 'Contador', 'Pago');
    await choose(user, 'Régimen', 'una SAS sin Caja');

    const { requiredGrossUyu } = reverseCalculate({
      ...base,
      exchangeRate: 45,
      regime: 'sas-sin-caja',
      useAccountant: true,
      accountantCost: 5000,
      targetNetUsd: 2000,
    });
    expect(lead('reverse')).toBe(usd(Math.round(requiredGrossUyu / 45)));
    expect(receipt().textContent).toContain(uyu(requiredGrossUyu));
  });
});

describe('shared state', () => {
  it('uses one regime and separate amounts for both modes', async () => {
    const { user } = await renderApp('reverse');
    await choose(user, 'Régimen', 'una SAS con Caja');
    expect(field('Monto por mes').value).toBe('2.000');
    await choose(user, 'Qué sabés', 'Facturo');

    expect(field('Régimen').value).toBe('sas-con-caja');
    expect(field('Monto por mes').value).toBe('3.000');
  });

  it('reads values stored by the previous version', async () => {
    localStorage.setItem('simulator-incomeUsd', JSON.stringify('3000'));
    localStorage.setItem('simulator-exchangeRate', JSON.stringify('39.5'));
    localStorage.setItem(
      'simulator-family',
      JSON.stringify({ hasSpouse: true, childrenCount: '2', disabledChildrenCount: 0, graduationYear: 2018 }),
    );
    await renderApp();

    expect(field('Monto por mes').value).toBe('3000');
    expect(field('Cónyuge').value).toBe('yes');
    expect(field('Hijos a cargo').value).toBe('2');
    expect(field('Año de egreso').value).toBe('2018');
    expect(field('Duración de la carrera').value).toBe('fourPlus');
  });

  it.each([
    ['simulator-family', 'null'],
    ['simulator-family', '[1]'],
    ['simulator-family', '{"hasSpouse":"yes"}'],
    ['simulator-regime', '"cooperativa"'],
    ['simulator-incomeUsd', '{}'],
    ['simulator-bpc', '7000'],
    ['simulator-useAccountant', '"false"'],
    ['simulator-bpsCategory', '13'],
    ['simulator-cajaCategory', '99'],
    ['simulator-currency', '"EUR"'],
  ])('falls back to the default for %s = %s', async (key, stored) => {
    localStorage.setItem(key, stored);
    const { user } = await renderApp();
    await pesosAt40(user);

    expect(lead()).toBe(uyu(106556));
  });

  it('reads a stored partial IRAE exemption as none', async () => {
    localStorage.setItem('simulator-iraeExemption', '"partial"');
    localStorage.setItem('simulator-regime', '"sas-sin-caja"');
    await renderApp();

    expect(field('Exoneración de IRAE').value).toBe('none');
    expect([...field('Exoneración de IRAE').options].map((o) => o.textContent)).toEqual(['No tengo', 'Tengo']);
  });

  it('counts the details that differ from the default', async () => {
    const { user } = await renderApp();
    const summary = () => details().querySelector('summary')!.textContent;
    await openDetails(user);
    expect(summary()).toBe('Más detalles');

    await choose(user, 'Clientes', 'de Uruguay');
    await choose(user, 'Facturación electrónica', 'Pago');
    await choose(user, 'Título universitario o terciario', 'Tengo');

    expect(summary()).toBe('Más detalles3');
  });

  it('"Empezar de nuevo" resets the form and keeps the dark mode choice', async () => {
    const { user } = await renderApp('reverse');
    await user.click(screen.getByRole('button', { name: 'Cambiar a modo claro' }));
    await amount(user, '8000');
    await rate(user, '50');
    await choose(user, 'Contador', 'Pago');

    await user.click(screen.getByRole('button', { name: 'Empezar de nuevo' }));

    expect(field('Qué sabés').value).toBe('normal');
    expect(field('Monto por mes').value).toBe('3.000');
    expect(field('1 dólar = $').value).toBe('39,5');
    expect(field('Contador').value).toBe('no');
    await choose(user, 'Qué sabés', 'Quiero cobrar');
    expect(field('Monto por mes').value).toBe('2.000');
    expect(localStorage.getItem('simulator-it-dark-mode')).toBe('false');
  });
});
