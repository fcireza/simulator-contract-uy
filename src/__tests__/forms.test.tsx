import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen, waitFor } from '@testing-library/react';
import { calculateNet, reverseCalculate, type TaxCalculationInput } from '../utils/taxCalculator';
import {
  AMOUNT_LABEL,
  MODES,
  RESULT_TITLE,
  amount,
  calculate,
  chooseSas,
  fill,
  openSection,
  rate,
  renderApp,
  setupBrowser,
  showBreakdown,
  teardownBrowser,
  text,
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
const uyu = (value: number) => `$${value.toLocaleString('es-UY')} UYU`;
const usd = (value: number) => `US$ ${value.toLocaleString('es-UY')}`;
const childrenBox = () => screen.getByRole('checkbox', { name: 'Hijos a cargo' }) as HTMLInputElement;
const noResult = (mode: 'normal' | 'reverse') => expect(screen.queryByText(RESULT_TITLE[mode])).toBeNull();

describe.each(MODES)('forms (%s mode)', (mode) => {
  it('unchecking "Hijos a cargo" clears both counts and the count can be retyped', async () => {
    const { user } = await renderApp(mode);
    await openSection(user, 'Situación Familiar');
    await user.click(childrenBox());
    await fill(user, 'Sin discapacidad', '2');
    await fill(user, 'Con discapacidad', '1');

    await user.click(childrenBox());
    expect(childrenBox().checked).toBe(false);
    expect(screen.queryByLabelText('Sin discapacidad')).toBeNull();

    await user.click(childrenBox());
    expect((screen.getByLabelText('Con discapacidad') as HTMLInputElement).value).toBe('0');
    await fill(user, 'Sin discapacidad', '');
    expect(childrenBox().checked).toBe(true);
    await user.type(screen.getByLabelText('Sin discapacidad'), '3');
    expect((screen.getByLabelText('Sin discapacidad') as HTMLInputElement).value).toBe('3');
  });

  it.each([
    ['Sin discapacidad', '99', 'Ingresá una cantidad entre 0 y 20'],
    ['Con discapacidad', 'dos', 'Ingresá una cantidad entre 0 y 20'],
    ['Año de graduación universitaria', '1949', 'Ingresá un año entre 1950 y 2026'],
    ['Año de graduación universitaria', '2027', 'Ingresá un año entre 1950 y 2026'],
  ])('rejects %s = %s with a visible error', async (label, value, message) => {
    const { user } = await renderApp(mode);
    await openSection(user, 'Situación Familiar');
    if (label.includes('discapacidad')) await user.click(childrenBox());
    await fill(user, label, value);
    await calculate(user);

    expect(screen.getByText(message)).toBeTruthy();
    expect(screen.getByLabelText(label).getAttribute('aria-invalid')).toBe('true');
    noResult(mode);
  });

  it.each([
    ['Tipo de Cambio (UYU/USD)', '0'],
    ['Tipo de Cambio (UYU/USD)', ''],
    ['Tipo de Cambio (UYU/USD)', '-40'],
    [/BPC \(\$\)/, '0'],
    [/BPC \(\$\)/, 'abc'],
    ['Costo mensual de contador (UYU)', ''],
    ['Costo mensual de contador (UYU)', '-5000'],
    ['Costo mensual de facturación (UYU)', 'abc'],
  ] as const)('shows an error instead of a result for %s = %j', async (label, value) => {
    const { user } = await renderApp(mode);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Contador' }));
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Facturación' }));
    await fill(user, label, value);
    // Collapsing must not hide the error
    await openSection(user, 'Servicios y gastos');
    await calculate(user);

    const field = screen.getByLabelText(label);
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(field.getAttribute('aria-describedby')!)!.textContent).toMatch(/Ingresá/);
    expect(text()).not.toContain('NaN');
    noResult(mode);
  });

  it.each(['USD', 'pesos uruguayos'])('treats an empty amount as an error in %s', async (currency) => {
    const { user } = await renderApp(mode);
    await user.click(screen.getByRole('button', { name: `Mostrar en ${currency === 'USD' ? 'dólares' : currency}` }));
    await amount(user, mode, '');
    await calculate(user);

    expect(screen.getByText('Ingresá un monto mayor que cero')).toBeTruthy();
    noResult(mode);
  });

  it('reads es-UY thousands separators', async () => {
    const { user } = await renderApp(mode);
    await rate(user, '40,0');
    await amount(user, mode, '5.000');
    await calculate(user);

    const expected =
      mode === 'normal'
        ? uyu(calculateNet({ ...base, incomeUsd: 5000 }).netUyu)
        : uyu(reverseCalculate({ ...base, targetNetUsd: 5000 }).requiredGrossUyu);
    expect(screen.getByText(expected)).toBeTruthy();
  });

  it('converts a UYU amount with the rate in the form, without rounding through whole dollars', async () => {
    const { user } = await renderApp(mode);
    await rate(user, '43');
    await user.click(screen.getByRole('button', { name: 'Mostrar en pesos uruguayos' }));
    await amount(user, mode, '100.000');
    await calculate(user);

    const input = { ...base, exchangeRate: 43 };
    const expected =
      mode === 'normal'
        ? uyu(calculateNet({ ...input, incomeUsd: 100000 / 43 }).netUyu)
        : uyu(reverseCalculate({ ...input, targetNetUsd: 100000 / 43 }).requiredGrossUyu);
    expect(screen.getByText(expected)).toBeTruthy();
    expect((screen.getByLabelText(AMOUNT_LABEL[mode]) as HTMLInputElement).value).toBe('100.000');
  });

  it('keeps the currency when the active one is clicked', async () => {
    const { user } = await renderApp(mode);
    await user.click(screen.getByRole('button', { name: 'Mostrar en dólares' }));

    expect(screen.getByRole('button', { name: 'Mostrar en dólares' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByLabelText(AMOUNT_LABEL[mode]).closest('div')!.textContent).toContain('(USD)');
  });

  it.each([
    ['the amount', async (user: Parameters<typeof amount>[0]) => amount(user, mode, '4000')],
    ['the rate', async (user: Parameters<typeof amount>[0]) => rate(user, '45')],
    [
      'the family',
      async (user: Parameters<typeof amount>[0]) => {
        await openSection(user, 'Situación Familiar');
        await user.click(screen.getByRole('checkbox', { name: 'Cónyuge a cargo' }));
      },
    ],
    [
      'a service',
      async (user: Parameters<typeof amount>[0]) => {
        await openSection(user, 'Servicios y gastos');
        await user.click(screen.getByRole('checkbox', { name: 'Servicio de Contador' }));
      },
    ],
    ['the client type', async (user: Parameters<typeof amount>[0]) => user.click(screen.getByLabelText(/^Local/))],
    ['the regime', async (user: Parameters<typeof amount>[0]) => chooseSas(user)],
  ])('clears the result when %s changes', async (_, change) => {
    const { user } = await renderApp(mode);
    await calculate(user);
    expect(screen.getByText(RESULT_TITLE[mode])).toBeTruthy();

    await change(user);

    noResult(mode);
  });

  it('follows the fetched rate and says when the default rate is in use', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', () => new Promise((resolve) => (respond = resolve)));
    const { user } = await renderApp(mode);
    const field = () => screen.getByLabelText(/Tipo de Cambio/) as HTMLInputElement;

    expect(field().value).toBe('39.5');
    expect(screen.getByText(/Usando el valor por defecto \(39,5\)/)).toBeTruthy();
    await calculate(user);

    await act(async () => respond({ ok: true, json: async () => ({ rates: { UYU: 41.42 } }) }));

    await waitFor(() => expect(field().value).toBe('41.42'));
    expect(screen.queryByText(/valor por defecto/)).toBeNull();
    expect(screen.getByText(RESULT_TITLE[mode])).toBeTruthy();
  });

  it('keeps a rate edited by the user when the fetch answers later', async () => {
    let respond!: (value: unknown) => void;
    vi.stubGlobal('fetch', () => new Promise((resolve) => (respond = resolve)));
    const { user } = await renderApp(mode);
    await rate(user, '45');

    await act(async () => respond({ ok: true, json: async () => ({ rates: { UYU: 41.42 } }) }));

    expect((screen.getByLabelText(/Tipo de Cambio/) as HTMLInputElement).value).toBe('45');
  });

  it('does not charge or send the escribana chosen for a SAS once back in Unipersonal', async () => {
    const { user } = await renderApp(mode);
    await rate(user, '40');
    await chooseSas(user);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Escribana (SAS)' }));
    await fill(user, 'Costo único de escribana (UYU)', 'abc');
    await user.selectOptions(screen.getByLabelText('Régimen Impositivo'), 'unipersonal');
    await calculate(user);
    await showBreakdown(user);

    const expected =
      mode === 'normal'
        ? uyu(calculateNet({ ...base, incomeUsd: 3000 }).netUyu)
        : uyu(reverseCalculate({ ...base, targetNetUsd: 2000 }).requiredGrossUyu);
    // In reverse mode the gross is both the highlight and a breakdown line
    expect(screen.getAllByText(expected).length).toBeGreaterThan(0);
    expect(text()).not.toContain('Pago único');
  });
});

describe('reverse results', () => {
  it('leaves the escribana out of the required gross and shows it as "Pago único"', async () => {
    const { user } = await renderApp('reverse');
    await rate(user, '40');
    await chooseSas(user);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Escribana (SAS)' }));
    await calculate(user);
    await showBreakdown(user);

    const { requiredGrossUyu } = reverseCalculate({ ...base, regime: 'sas-sin-caja', targetNetUsd: 2000 });
    expect(screen.getAllByText(uyu(requiredGrossUyu)).length).toBeGreaterThan(0);
    expect(screen.getByText(/Pago único: escribana/).closest('[data-line]')!.textContent).toContain('$8.000 UYU');
  });

  it('applies the BPS category, other FONASA coverage and career duration', async () => {
    const { user } = await renderApp('reverse');
    await rate(user, '40');
    await user.selectOptions(screen.getByLabelText('Categoría BPS'), '15');
    await user.click(screen.getByRole('checkbox', { name: 'Ya tengo cobertura FONASA por otra actividad' }));
    await openSection(user, 'Situación Familiar');
    await fill(user, 'Año de graduación universitaria', '2015');
    await user.selectOptions(screen.getByLabelText('Duración de la carrera'), 'under4');
    await amount(user, 'reverse', '5000');
    await calculate(user);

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
    expect(screen.getByText(uyu(requiredGrossUyu))).toBeTruthy();
  });

  it('shows the fields the engine returns, with the edited rate', async () => {
    const { user } = await renderApp('reverse');
    await rate(user, '45');
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Contador' }));
    await chooseSas(user);
    await calculate(user);
    await showBreakdown(user);

    const expected = reverseCalculate({
      ...base,
      exchangeRate: 45,
      regime: 'sas-sin-caja',
      useAccountant: true,
      accountantCost: 5000,
      targetNetUsd: 2000,
    });
    expect(screen.getByText(usd(expected.requiredGrossUsd))).toBeTruthy();
    expect(screen.getAllByText(uyu(expected.requiredGrossUyu)).length).toBeGreaterThan(0);
    expect(screen.getByText('$45 UYU/USD')).toBeTruthy();
  });
});

describe('shared state', () => {
  it('uses one regime for both modes', async () => {
    const { user } = await renderApp('reverse');
    await chooseSas(user, { caja: true });
    await user.click(screen.getByRole('button', { name: 'Simulación Normal' }));

    expect((screen.getByLabelText('Régimen Impositivo') as HTMLSelectElement).value).toBe('sas');
    expect(screen.getByRole('switch', { name: 'Aporta a Caja Profesional' }).getAttribute('aria-checked')).toBe('true');
    await calculate(user);
    expect(screen.getByText('SAS con Caja Profesional')).toBeTruthy();
  });

  it('reads values stored by the previous version', async () => {
    localStorage.setItem('simulator-incomeUsd', JSON.stringify('3000'));
    localStorage.setItem('simulator-exchangeRate', JSON.stringify('39.5'));
    localStorage.setItem(
      'simulator-family',
      JSON.stringify({ hasSpouse: true, childrenCount: 2, disabledChildrenCount: 0, graduationYear: 2018 }),
    );
    const { user } = await renderApp();
    await openSection(user, 'Situación Familiar');

    expect((screen.getByLabelText(AMOUNT_LABEL.normal) as HTMLInputElement).value).toBe('3000');
    expect((screen.getByRole('checkbox', { name: 'Cónyuge a cargo' }) as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Sin discapacidad') as HTMLInputElement).value).toBe('2');
    expect((screen.getByLabelText('Duración de la carrera') as HTMLSelectElement).value).toBe('fourPlus');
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
    await rate(user, '40');
    await calculate(user);

    expect(screen.getByText(uyu(106556))).toBeTruthy();
  });

  it('reads a stored partial IRAE exemption as none', async () => {
    localStorage.setItem('simulator-iraeExemption', '"partial"');
    const { user } = await renderApp();
    await chooseSas(user);

    expect(screen.getByRole('button', { name: 'Sin' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Parcial' })).toBeNull();
    expect(screen.getByText(/más del 50% de los costos directos en Uruguay/)).toBeTruthy();
    expect(screen.getByText(/declaración jurada/)).toBeTruthy();
  });

  it('"Limpiar datos guardados" resets the form and keeps the dark mode choice', async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole('button', { name: 'Modo oscuro' }));
    await amount(user, 'normal', '8000');
    await calculate(user);

    await user.click(screen.getByRole('button', { name: 'Limpiar datos guardados' }));

    expect((screen.getByLabelText(AMOUNT_LABEL.normal) as HTMLInputElement).value).toBe('3000');
    noResult('normal');
    expect(localStorage.getItem('simulator-it-dark-mode')).toBe('false');
    expect(screen.getByRole('button', { name: 'Modo oscuro' }).getAttribute('aria-pressed')).toBe('false');
  });
});

describe.each(MODES)('exchange rate decimals (%s mode)', (mode) => {
  it.each(['39,125', '39.125'])('reads the rate "%s" as a decimal, never as thousands', async (typed) => {
    const { user } = await renderApp(mode);
    await rate(user, typed);
    await calculate(user);
    await showBreakdown(user);
    expect(text()).toContain('$39,125 UYU/USD');
  });

  it('rejects a rate with thousands', async () => {
    const { user } = await renderApp(mode);
    await rate(user, '1.234,56');
    await calculate(user);
    expect(screen.getByText('Ingresá un tipo de cambio mayor que cero')).toBeTruthy();
  });
});

describe.each(MODES)('while the form changes (%s mode)', (mode) => {
  it('keeps the result and updates it when the exchange rate arrives late', async () => {
    let respond: (response: Response) => void = () => {};
    vi.stubGlobal('fetch', () => new Promise<Response>((resolve) => (respond = resolve)));
    const { user } = await renderApp(mode);
    await calculate(user);
    await showBreakdown(user);
    expect(text()).toContain('$39,5 UYU/USD');
    await act(async () => respond(new Response(JSON.stringify({ rates: { UYU: 41.42 } }))));
    await waitFor(() => expect(text()).toContain('$41,42 UYU/USD'));
    expect(screen.getByText(RESULT_TITLE[mode])).toBeTruthy();
  });

  it('keeps a section open while its invalid field is being corrected', async () => {
    localStorage.setItem('simulator-useAccountant', 'true');
    localStorage.setItem('simulator-accountantCost', '""');
    const { user } = await renderApp(mode);
    await calculate(user);
    await user.type(screen.getByLabelText(/Costo.*Contador|Contador.*Costo/i), '7000');
    expect(screen.getByLabelText<HTMLInputElement>(/Costo.*Contador|Contador.*Costo/i).value).toBe('7000');
  });

  it('says that pesos cannot be shown as dollars without a valid rate', async () => {
    const { user } = await renderApp(mode);
    await user.click(screen.getByRole('button', { name: 'Mostrar en pesos uruguayos' }));
    await amount(user, mode, '120000');
    await rate(user, '');
    await user.click(screen.getByRole('button', { name: 'Mostrar en dólares' }));
    expect(screen.getByText('No se puede convertir a USD: tipo de cambio inválido')).toBeTruthy();
  });
});
