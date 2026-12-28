import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { calculate, renderApp, setupBrowser, teardownBrowser, text } from './helpers';
import {
  guideSections,
  importantConsiderations,
  incomeRules,
  structureDataList,
  comparisonTableRows,
} from '../data/guideData';
import { calculateNet, compareRegimes, type TaxCalculationInput } from '../utils/taxCalculator';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const uyu = (value: number) => `$${value.toLocaleString('es-UY')}`;
const guide = () =>
  JSON.stringify([guideSections, structureDataList, comparisonTableRows, incomeRules, importantConsiderations]);

const WRONG = [
  /12[.,]5/,
  /24[.,]5/,
  /29[.,]5/,
  /9[.,]5%/,
  /15 BPC\s*=\s*\$/,
  /tope/i,
  /\/año/,
  /partial|parcial 50/i,
  /±\d+%/,
  /\$476/,
  /cada hijo: \+/i,
  /según nivel de ingreso/i,
  /Ley 18\.829/,
  /Prestaciones y Cotizaciones/,
  /Base de Prestaciones\)/,
];

describe('texts match S2-S9', () => {
  it.each(WRONG.map((pattern) => [pattern]))('the guide data has no %s', (pattern) => {
    expect(guide()).not.toMatch(pattern);
  });

  it.each(['/guia', '/acerca'])('%s has no wrong claim', async (path) => {
    window.history.replaceState(null, '', path);
    await renderApp();

    for (const pattern of WRONG) expect(text()).not.toMatch(pattern);
  });

  it('the guide dialog has no wrong claim and states the monthly child deduction', async () => {
    const { user } = await renderApp();
    await calculate(user);
    await user.click(screen.getByRole('button', { name: 'Ver guía completa de impuestos →' }));
    const dialog = screen.getByRole('dialog').textContent!;

    for (const pattern of WRONG) expect(dialog).not.toMatch(pattern);
    expect(dialog).toContain('$11.440 por mes');
    expect(dialog).toContain('22,5% + 0,1% FRL');
  });

  it('quotes the examples the engine gives', () => {
    const input: Omit<TaxCalculationInput, 'regime'> = {
      incomeUsd: 5000,
      exchangeRate: 40,
      clientType: 'exterior',
      useAccountant: false,
      useEscribana: false,
      useFacturacion: false,
      year: 2026,
    };
    for (const incomeUsd of [3000, 5000, 8000]) {
      for (const result of compareRegimes({ ...input, incomeUsd })) expect(guide()).toContain(uyu(result.netUyu));
    }
    const family = { hasSpouse: true, childrenCount: 2, disabledChildrenCount: 0, graduationYear: 0 };
    const withFamily = calculateNet({ ...input, regime: 'unipersonal', family });
    expect(guide()).toContain(uyu(withFamily.fonasaAmount!));
    expect(guide()).toContain(uyu(withFamily.netUyu));
  });
});
