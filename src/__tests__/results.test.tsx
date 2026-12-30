import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { calculateNet, type TaxCalculationInput } from '../utils/taxCalculator';
import {
  MODES,
  amount,
  choose,
  fill,
  field,
  inDollars,
  inPesos,
  lead,
  line,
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

const base: TaxCalculationInput = {
  incomeUsd: 5000,
  exchangeRate: 40,
  clientType: 'exterior',
  regime: 'unipersonal',
  useAccountant: false,
  useEscribana: false,
  useFacturacion: false,
};

async function simulate(user: UserEvent, income = '5000') {
  await inPesos(user);
  await rate(user, '40');
  await inDollars(user);
  await amount(user, income);
  await inPesos(user);
}

const cards = () => within(screen.getByRole('region', { name: 'Probá otros caminos' }));
const card = (question: string) => cards().getByRole('button', { name: new RegExp(question.replace(/[?¿]/g, '\\$&')) });

describe('receipt golden values', () => {
  it('shows retirement and FONASA separately', async () => {
    const { user } = await renderApp();
    await simulate(user);

    expect(line('Jubilación (BPS)')).toContain('−$ 4.594');
    expect(line('Salud (FONASA)')).toContain('−$ 6.300');
    expect(lead()).toBe('$ 173.759');
    expect(within(receipt()).getByText('Facturás').closest('p')!.textContent).toContain('$ 200.000');
    expect(receipt().textContent).toContain('86,9%');
    expect(receipt().textContent).toContain(usd(4344));
  });

  it('shows dividends and keeps the escribana out of the net', async () => {
    const { user } = await renderApp();
    await choose(user, 'Régimen', 'una SAS sin Caja');
    await choose(user, 'Escribana', 'Necesito');
    await simulate(user);

    expect(line('IRPF por dividendos')).toContain('−$ 9.765');
    expect(receipt().textContent).toContain('Aparte, la escribana: $ 8.000, una sola vez.');
    expect(lead()).toBe('$ 129.731');
  });

  it('applies the family situation', async () => {
    const { user } = await renderApp();
    await choose(user, 'Cónyuge', 'con cónyuge a cargo');
    await choose(user, 'Hijos a cargo', 'con 2 hijos');
    await simulate(user);

    expect(line('Salud (FONASA)')).toContain('−$ 11.200');
    expect(line('IRPF')).toContain('−$ 13.125');
    expect(lead()).toBe('$ 171.081');
  });

  it('shows no IRAE nor dividend tax with the exemption', async () => {
    const { user } = await renderApp();
    await choose(user, 'Régimen', 'una SAS sin Caja');
    await choose(user, 'Exoneración de IRAE', 'Tengo');
    await simulate(user);

    expect(line('IRAE, exonerado')).toContain('$ 0');
    expect(within(receipt()).queryByText('IRPF por dividendos')).toBeNull();
    expect(lead()).toBe('$ 189.496');
  });

  it('offers the Caja categories and charges the chosen one', async () => {
    const { user } = await renderApp();
    await choose(user, 'Régimen', 'una SAS con Caja');
    expect(field('Categoría de Caja').value).toBe('2');
    expect(field('Categoría de Caja').options).toHaveLength(10);
    expect(screen.queryByLabelText('Categoría de BPS')).toBeNull();
    await simulate(user);

    expect(line('Caja Profesional')).toContain('−$ 13.441');
    expect(lead()).toBe('$ 127.000');
  });

  it.each(['una unipersonal', 'una SAS sin Caja', 'una SAS con Caja'])(
    'notes the VAT outside the net for %s',
    async (regime) => {
      const { user } = await renderApp();
      await choose(user, 'Régimen', regime);
      await choose(user, 'Clientes', 'de Uruguay');
      await simulate(user);

      expect(receipt().textContent).toContain('En la factura sumale $ 44.000 de IVA');
    },
  );

  it('offers the BPS categories from 11 BFC in Unipersonal and 15 in SAS', async () => {
    const { user } = await renderApp();
    const select = () => field('Categoría de BPS');

    expect(select().value).toBe('11');
    expect(select().options[0].textContent).toBe('mínima, de $ 4.594');
    await choose(user, 'Categoría de BPS', '15');
    await simulate(user);
    expect(line('Jubilación (BPS)')).toContain('−$ 6.265');

    await choose(user, 'Categoría de BPS', '11');
    await choose(user, 'Régimen', 'una SAS sin Caja');
    expect(select().value).toBe('15');
    expect(select().options[0].textContent).toBe('mínima, de $ 6.265');
  });

  it('drops the FONASA minimum with other coverage', async () => {
    const { user } = await renderApp();
    await choose(user, 'Otra cobertura de FONASA', 'Ya tengo');
    await simulate(user, '3000');

    expect(line('Salud (FONASA)')).toContain('−$ 3.780');
  });

  it('asks for the year and the career only with a degree, and applies them', async () => {
    const { user } = await renderApp();
    const degree = 'Título universitario o terciario';
    expect(screen.queryByLabelText('Año de egreso')).toBeNull();
    await choose(user, degree, 'Tengo');
    expect(field('Año de egreso').value).toBe('');
    expect(screen.queryByRole('alert')).toBeNull();
    await fill(user, 'Año de egreso', '2015');
    await choose(user, 'Duración de la carrera', 'de menos de 4 años');
    await simulate(user);

    // 1 BPC a year from year 10 for careers under 4 years
    expect(line('Fondo de Solidaridad')).toContain('−$ 572');

    await choose(user, degree, 'No tengo');
    expect(screen.queryByLabelText('Año de egreso')).toBeNull();
    expect(within(receipt()).queryByText('Fondo de Solidaridad')).toBeNull();
  });

  it.each(MODES)('explains contributions above the income (%s)', async (mode) => {
    const { user } = await renderApp(mode);
    if (mode === 'reverse') await choose(user, 'Régimen', 'una SAS con Caja');
    await amount(user, mode === 'normal' ? '100' : '0,001');

    const explained = /los aportes y gastos superan lo que facturás/;
    if (mode === 'normal') expect(receipt().textContent).toMatch(explained);
    else expect(receipt().textContent).not.toMatch(explained);
  });

  it.each(['US$ dólares', '$ pesos'])('lists lines that add up to the total in %s', async (currency) => {
    const { user } = await renderApp();
    await choose(user, 'Régimen', 'una SAS sin Caja');
    await choose(user, 'Contador', 'Pago');
    await choose(user, 'Facturación electrónica', 'Pago');
    await amount(user, '4321');
    await user.click(screen.getByRole('radio', { name: currency }));

    const value = (content: string) => Number(content.replace(/[^\d]/g, ''));
    const parts = within(receipt())
      .getAllByRole('listitem')
      .map((item) => value(item.querySelector('b')!.textContent!));
    const row = (label: RegExp) =>
      value(within(receipt()).getByText(label).closest('p')!.querySelector('b')!.textContent!);

    expect(parts.length).toBeGreaterThan(4);
    expect(parts.reduce((sum, part) => sum + part, 0) + row(/^Te queda$|^Te queda /)).toBe(row(/^Facturás$/));
  });
});

describe('other paths', () => {
  it('offers the other regimes, 20% more, one more child and the accountant', async () => {
    await renderApp();

    expect(
      cards()
        .getAllByRole('listitem')
        .map((item) => item.querySelector('span')!.textContent),
    ).toEqual([
      '¿Y si fuera SAS sin Caja?',
      '¿Y si fuera SAS con Caja?',
      '¿Y si facturo un 20% más?',
      '¿Y si tengo un hijo más?',
      '¿Y si pago un contador?',
    ]);
    expect(cards().getByText(/categoría de BPS arranca en la mínima: confirmalo con un contador/)).toBeTruthy();
  });

  it('expands and collapses the cards on phones', async () => {
    const { user } = await renderApp();
    const more = cards().getByRole('button', { name: 'Ver más' });
    expect(more.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(more.getAttribute('aria-controls')!)).toBe(cards().getByRole('list'));

    await user.click(more);

    expect(more.textContent).toBe('Ver menos');
    expect(more.getAttribute('aria-expanded')).toBe('true');
  });

  it('shows the result and the difference, then applies the change and shows the receipt', async () => {
    const { user } = await renderApp();
    await inPesos(user);
    const net = (regime: TaxCalculationInput['regime']) =>
      calculateNet({ ...base, incomeUsd: 3000, exchangeRate: 39.5, regime }).netUyu;
    const other = card('¿Y si fuera SAS sin Caja?');
    expect(other.textContent).toContain(uyu(net('sas-sin-caja')));
    expect(other.textContent).toContain(`${uyu(net('unipersonal') - net('sas-sin-caja'))} menos`);

    await user.click(other);

    expect(field('Régimen').value).toBe('sas-sin-caja');
    expect(lead()).toBe(uyu(net('sas-sin-caja')));
    expect(document.activeElement).toBe(receipt());
    expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts).toEqual([receipt()]);
  });

  it.each([
    ['US$ dólares', '3.600'],
    ['$ pesos', '144.000'],
  ])('bills 20%% more while showing %s', async (currency, shown) => {
    const { user } = await renderApp();
    await inPesos(user);
    await rate(user, '40');
    await user.click(screen.getByRole('radio', { name: currency }));

    await user.click(card('¿Y si facturo un 20% más?'));

    expect(field('Monto por mes').value).toBe(shown);
    expect(localStorage.getItem('simulator-incomeCurrency') ?? '"USD"').toBe('"USD"');
  });

  it('scales an amount typed in pesos in pesos', async () => {
    const { user } = await renderApp();
    await inPesos(user);
    await amount(user, '100.000');

    await user.click(card('¿Y si facturo un 20% más?'));

    expect(field('Monto por mes').value).toBe('120.000');
  });

  it('adds a child and toggles the accountant', async () => {
    const { user } = await renderApp();
    await user.click(card('¿Y si tengo un hijo más?'));
    expect(field('Hijos a cargo').value).toBe('1');
    await user.click(card('¿Y si pago un contador?'));
    expect(field('Contador').value).toBe('yes');
    await user.click(card('¿Y si no pago contador?'));
    expect(field('Contador').value).toBe('no');
  });

  it('asks about what is wanted in reverse mode, and has no child card with Caja', async () => {
    const { user } = await renderApp('reverse');
    await choose(user, 'Régimen', 'una SAS con Caja');

    expect(card('¿Y si quiero un 20% más?')).toBeTruthy();
    expect(cards().queryByRole('button', { name: /hijo más/ })).toBeNull();
  });
});

describe('notices', () => {
  const notice = /Los valores usados son de 2026/;

  it('says the values are from 2026 when the current year is later', async () => {
    setupBrowser('2027-01-02T12:00:00');
    await renderApp();

    expect(screen.getByText(notice)).toBeTruthy();
    expect(receipt().textContent).toContain('Valores de 2026');
  });

  it('has no year notice during 2026', async () => {
    await renderApp();

    expect(screen.queryByText(notice)).toBeNull();
  });

  it('announces the net 800 ms after the last change', async () => {
    vi.useFakeTimers();
    await renderApp();
    const status = () => screen.getByRole('status').textContent;

    fireEvent.change(field('Monto por mes'), { target: { value: '4000' } });
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.change(field('Monto por mes'), { target: { value: '5000' } });
    act(() => void vi.advanceTimersByTime(500));
    expect(status()).toBe('');
    act(() => void vi.advanceTimersByTime(300));
    expect(status()).toBe(`Te quedan ${lead()} por mes`);

    fireEvent.change(field('Monto por mes'), { target: { value: '' } });
    expect(status()).toBe('');
    expect(queryReceipt()).toBeNull();
    expect(text()).not.toContain('NaN');
  });

  it('keeps every section of the details reachable', async () => {
    const { user } = await renderApp();
    await openDetails(user);

    expect(screen.getByText('Más detalles').closest('details')!.open).toBe(true);
  });
});
