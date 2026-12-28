import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import {
  MODES,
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

/** Label and amount of one breakdown line */
const line = (label: RegExp) => screen.getByText(label).closest('[data-line]')!.textContent;

async function simulate(user: UserEvent, income = '5000') {
  await rate(user, '40');
  await amount(user, 'normal', income);
  await calculate(user);
  await showBreakdown(user);
}

describe('result lines (S11 golden values)', () => {
  it('shows retirement and FONASA separately', async () => {
    const { user } = await renderApp();
    await simulate(user);

    expect(line(/Jubilación BPS \+ FRL \(22,6%\)/)).toContain('-$4.594 UYU');
    expect(line(/^FONASA \(4,5%\)/)).toContain('-$6.300 UYU');
    expect(screen.getByText('$173.759 UYU')).toBeTruthy();
  });

  it('shows dividends and keeps the escribana out of the net as "Pago único"', async () => {
    const { user } = await renderApp();
    await chooseSas(user);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Escribana (SAS)' }));
    await simulate(user);

    expect(line(/IRPF sobre dividendos \(7%\)/)).toContain('-$9.765 UYU');
    expect(line(/Pago único: escribana/)).toContain('$8.000 UYU');
    expect(screen.getByText('$129.731 UYU')).toBeTruthy();
  });

  it('shows the IRPF deductions of the S4 rules', async () => {
    const { user } = await renderApp();
    await openSection(user, 'Situación Familiar');
    await user.click(screen.getByRole('checkbox', { name: 'Cónyuge a cargo' }));
    await user.click(screen.getByRole('checkbox', { name: 'Hijos a cargo' }));
    await fill(user, 'Sin discapacidad', '2');
    await simulate(user);
    await user.click(screen.getByRole('button', { name: /^IRPF/ }));

    expect(line(/^FONASA \(/)).toContain('-$11.200 UYU');
    expect(line(/^IRPF$/)).toContain('-$13.125 UYU');
    expect(line(/Deducción por hijos/)).toContain('$22.880 UYU');
    expect(text()).toContain('el 14% de las deducciones, o el 8% si el bruto supera 15 BPC');
    expect(text()).toContain('15% personal + 0,1% FRL');
    expect(screen.getByText('$171.081 UYU')).toBeTruthy();
  });

  it('shows no IRAE nor dividend tax with total exemption', async () => {
    const { user } = await renderApp();
    await chooseSas(user);
    await user.click(screen.getByRole('button', { name: 'Total' }));
    await simulate(user);

    expect(line(/IRAE \(exonerado\)/)).toContain('$0 UYU');
    expect(screen.queryByText(/IRPF sobre dividendos/)).toBeNull();
    expect(screen.getByText('$189.496 UYU')).toBeTruthy();
  });

  it.each([
    ['unipersonal', async () => {}],
    ['SAS sin Caja', async (user: UserEvent) => chooseSas(user)],
    ['SAS con Caja', async (user: UserEvent) => chooseSas(user, { caja: true })],
  ])('shows VAT as added on the invoice for %s', async (_, choose) => {
    const { user } = await renderApp();
    await choose(user);
    await user.click(screen.getByLabelText(/^Local/));
    await simulate(user);

    expect(line(/IVA \(22%\): se suma en la factura/)).toContain('+$44.000 UYU');
  });

  it.each(MODES)('explains a net of 0 caused by contributions (%s)', async (mode) => {
    const { user } = await renderApp(mode);
    await rate(user, '40');
    if (mode === 'normal') await amount(user, mode, '100');
    else {
      await chooseSas(user, { caja: true });
      await amount(user, mode, '0,001');
    }
    await calculate(user);

    if (mode === 'normal') expect(screen.getByText(/superan lo facturado, por eso el neto figura en \$0/)).toBeTruthy();
    else expect(screen.queryByText(/por eso el neto figura/)).toBeNull();
  });
});

describe('new controls', () => {
  it('offers the BPS categories with their amount, from 11 BFC in Unipersonal and 15 in SAS', async () => {
    const { user } = await renderApp();
    const select = () => screen.getByLabelText('Categoría BPS') as HTMLSelectElement;

    expect(select().value).toBe('11');
    expect(select().options[0].textContent).toBe('11 BFC: $4.594 por mes');
    await user.selectOptions(select(), '15');
    await simulate(user);
    expect(line(/Jubilación BPS/)).toContain('-$6.265 UYU');

    await user.selectOptions(select(), '11');
    await chooseSas(user);
    expect(select().value).toBe('15');
    expect(select().options[0].textContent).toBe('15 BFC: $6.265 por mes');
  });

  it('offers the Caja categories in SAS con Caja', async () => {
    const { user } = await renderApp();
    await chooseSas(user, { caja: true });
    const select = screen.getByLabelText('Categoría de Caja Profesional') as HTMLSelectElement;

    expect(select.value).toBe('2');
    expect(select.options[1].textContent).toBe('Categoría 2: $13.441 por mes');
    expect(screen.queryByLabelText('Categoría BPS')).toBeNull();
    await simulate(user);
    expect(line(/^Caja Profesional/)).toContain('-$13.441 UYU');
    expect(screen.getByText('$127.000 UYU')).toBeTruthy();
  });

  it('drops the FONASA minimum with other coverage', async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole('checkbox', { name: 'Ya tengo cobertura FONASA por otra actividad' }));
    await simulate(user, '3000');

    expect(line(/^FONASA \(/)).toContain('-$3.780 UYU');
  });

  it('asks for the career duration once a graduation year is set and applies it', async () => {
    const { user } = await renderApp();
    await openSection(user, 'Situación Familiar');
    expect(screen.queryByLabelText('Duración de la carrera')).toBeNull();
    await fill(user, 'Año de graduación universitaria', '201');
    expect(screen.queryByLabelText('Duración de la carrera')).toBeNull();
    await fill(user, 'Año de graduación universitaria', '2015');
    await user.selectOptions(screen.getByLabelText('Duración de la carrera'), 'under4');
    await simulate(user);

    // 1 BPC a year from year 10 for careers under 4 years
    expect(line(/^Fondo de Solidaridad$/)).toContain('-$572 UYU');
  });
});

describe('notices', () => {
  const notice = /Los valores usados son de 2026/;

  it('says the values are from 2026 when the current year is later', async () => {
    setupBrowser('2027-01-02T12:00:00');
    await renderApp();

    expect(screen.getByText(notice)).toBeTruthy();
  });

  it('has no year notice during 2026', async () => {
    await renderApp();

    expect(screen.queryByText(notice)).toBeNull();
  });

  it.each([
    ['unipersonal', async () => {}, [/la remuneración percibida/]],
    ['SAS sin Caja', async (user: UserEvent) => chooseSas(user), [/la remuneración percibida/, /por analogía/]],
    ['SAS con Caja', async (user: UserEvent) => chooseSas(user, { caja: true }), [/sueldos fictos de enero de 2025/]],
  ])('flags the estimates of %s', async (_, choose, patterns) => {
    const { user } = await renderApp();
    await choose(user);
    await calculate(user);

    for (const pattern of patterns) expect(screen.getByText(pattern)).toBeTruthy();
  });

  it('shows every new amount and estimate in the regime comparison', async () => {
    const { user } = await renderApp();
    await user.click(screen.getByLabelText(/^Local/));
    await chooseSas(user);
    await openSection(user, 'Servicios y gastos');
    await user.click(screen.getByRole('checkbox', { name: 'Servicio de Escribana (SAS)' }));
    await rate(user, '40');
    await amount(user, 'normal', '5000');
    await calculate(user);
    await user.click(screen.getByRole('button', { name: 'Comparar regímenes impositivos' }));
    const dialog = within(screen.getByRole('dialog', { name: 'Comparación de Regímenes' }));

    expect(dialog.getAllByText(/Jubilación BPS/)).toHaveLength(2);
    expect(dialog.getAllByText(/IRPF sobre dividendos/)).toHaveLength(2);
    expect(dialog.getAllByText(/Pago único: escribana/)).toHaveLength(2);
    expect(dialog.getAllByText(/IVA \(22%\): se suma en la factura/)).toHaveLength(3);
    expect(dialog.getByText(/Las cifras de SAS y Caja son estimaciones a confirmar con un contador/)).toBeTruthy();
    expect(dialog.getByText(/categoría mínima de BPS/)).toBeTruthy();
  });
});
