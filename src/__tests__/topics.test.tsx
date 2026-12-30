import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { BPC_VALUE, IRPF_BRACKETS } from '../data/taxParameters';
import type { Locale, RoutePath } from '../seo/routes';
import { calculateNet, compareRegimes, type TaxCalculationInput } from '../utils/taxCalculator';
import { setupBrowser, teardownBrowser } from './helpers';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const INCOMES = [3000, 5000, 8000];
const INPUT: Omit<TaxCalculationInput, 'regime' | 'incomeUsd'> = {
  exchangeRate: 40,
  clientType: 'exterior',
  useAccountant: false,
  useEscribana: false,
  useFacturacion: false,
  year: 2026,
};

const open = (path: RoutePath) => {
  window.history.replaceState(null, '', path);
  return render(<App />);
};
/** Cell texts of the body rows of the table in a named region */
const rows = (name: string) =>
  [...within(screen.getByRole('region', { name })).getByRole('table').querySelectorAll('tbody tr')].map((row) =>
    [...row.children].map((cell) => cell.textContent!),
  );
const pesos = (value: number, locale: Locale) => `$${value.toLocaleString(locale === 'es' ? 'es-UY' : 'en-US')}`;

const STRUCTURES = [
  {
    locale: 'es',
    path: '/unipersonal-vs-sas',
    h1: 'Unipersonal o SAS para contractors IT en Uruguay',
    none: 'Neto sin exoneración de IRAE',
    full: 'Neto con exoneración total de IRAE',
    claims: [
      'Sin exoneración de IRAE, la Unipersonal deja más neto que cualquiera de las dos SAS a US$ 3.000, 5.000 y 8.000 por mes.',
      'Con exoneración total de IRAE, las dos SAS dejan más que la Unipersonal en los tres ingresos.',
    ],
  },
  {
    locale: 'en',
    path: '/en/unipersonal-vs-sas',
    h1: 'Unipersonal vs SAS for IT contractors in Uruguay',
    none: 'Net without IRAE exemption',
    full: 'Net with total IRAE exemption',
    claims: [
      'Without IRAE exemption, the Unipersonal leaves you more than either SAS at US$ 3,000, 5,000 and 8,000 a month.',
      'With total IRAE exemption, both kinds of SAS leave you more than the Unipersonal at all three incomes.',
    ],
  },
] as const;

describe('structures page (S3)', () => {
  it.each(STRUCTURES)('$path shows the nets of the engine', ({ locale, path, h1, none, full }) => {
    open(path);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(h1);
    for (const [name, iraeExemption] of [
      [none, 'none'],
      [full, 'full'],
    ] as const) {
      expect(rows(name).map((row) => row.slice(1))).toEqual(
        INCOMES.map((incomeUsd) =>
          compareRegimes({ ...INPUT, incomeUsd, iraeExemption }).map((result) => pesos(result.netUyu, locale)),
        ),
      );
    }
  });

  it.each(STRUCTURES)('$path only says what the figures show', ({ path, claims }) => {
    for (const incomeUsd of INCOMES) {
      const [own, ...sas] = compareRegimes({ ...INPUT, incomeUsd }).map((result) => result.netUyu);
      expect(sas.filter((net) => net >= own)).toEqual([]);
      const exempt = compareRegimes({ ...INPUT, incomeUsd, iraeExemption: 'full' }).map((result) => result.netUyu);
      expect(exempt.slice(1).filter((net) => net <= exempt[0])).toEqual([]);
    }
    open(path);

    for (const claim of claims) expect(document.body.textContent).toContain(claim);
  });
});

const IRPF = [
  {
    locale: 'es',
    path: '/irpf-para-contractors',
    h1: 'IRPF para contractors IT en Uruguay',
    brackets: 'Tramos del IRPF',
    example: 'Ejemplo de IRPF paso a paso',
    monthly: 'IRPF por mes según lo facturado',
    company: 'Impuestos de una SAS por mes',
  },
  {
    locale: 'en',
    path: '/en/irpf-for-contractors',
    h1: 'IRPF for IT contractors in Uruguay',
    brackets: 'IRPF brackets',
    example: 'IRPF example step by step',
    monthly: 'Monthly IRPF by billing',
    company: 'Monthly taxes of an SAS',
  },
] as const;

/** The amount of a cell, without its sign and symbols */
const amount = (cell: string) => Number(cell.replace(/[^\d]/g, ''));

describe('IRPF page (S3)', () => {
  it.each(IRPF)('$path lists every bracket in BPC and pesos', ({ locale, path, h1, brackets }) => {
    open(path);
    const table = rows(brackets);

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(h1);
    expect(table).toHaveLength(IRPF_BRACKETS.length);
    IRPF_BRACKETS.forEach(({ limitBpc }, i) => {
      if (limitBpc !== Infinity) expect(table[i][1]).toContain(pesos(limitBpc * BPC_VALUE, locale));
    });
  });

  it.each(IRPF)('$path has an example whose lines add up to the engine', ({ locale, path, example }) => {
    const result = calculateNet({ ...INPUT, regime: 'unipersonal', incomeUsd: 5000 });
    open(path);
    const table = rows(example);
    const value = (i: number) => amount(table[i < 0 ? table.length + i : i][1]);

    // Billing, base, one line per bracket reached, tax by scale, deductions, what they subtract, IRPF
    expect(table[0][1]).toBe(pesos(result.incomeUyu, locale));
    expect(value(1)).toBe(result.incomeUyu * 0.7);
    const perBracket = table.slice(2, -4).map((row) => amount(row[1]));
    expect(perBracket).toHaveLength(4);
    expect(perBracket.reduce((a, b) => a + b, 0)).toBe(value(-4));
    expect(value(-3)).toBe(Math.round(11 * 1847.96 * 0.151 + result.fonasaAmount!));
    expect(value(-2)).toBe(Math.round(value(-3) * 0.08));
    expect(value(-4) - value(-2)).toBe(result.irpf);
    expect(value(-1)).toBe(result.irpf);
  });

  it.each(IRPF)(
    '$path shows the monthly IRPF and the SAS taxes of the engine',
    ({ locale, path, monthly, company }) => {
      open(path);

      expect(rows(monthly).map((row) => row[1])).toEqual(
        INCOMES.map((incomeUsd) => pesos(calculateNet({ ...INPUT, regime: 'unipersonal', incomeUsd }).irpf, locale)),
      );
      expect(rows(company).map((row) => row.slice(1))).toEqual(
        INCOMES.map((incomeUsd) => {
          const [, caja, bps] = compareRegimes({ ...INPUT, incomeUsd });
          return [caja.irae, caja.dividendTax, bps.dividendTax].map((value) => pesos(value, locale));
        }),
      );
    },
  );

  it.each([
    ['/guia', '/unipersonal-vs-sas', '/irpf-para-contractors'],
    ['/en/guide', '/en/unipersonal-vs-sas', '/en/irpf-for-contractors'],
  ] as const)('%s and its footer link both topic pages outside the cards', (path, structures, irpf) => {
    open(path);

    for (const href of [structures, irpf]) {
      expect(screen.getByRole('contentinfo').querySelector(`a[href="${href}"]`)).not.toBeNull();
      const inGuide = screen.getByRole('main').querySelector(`a[href="${href}"]`)!;
      expect(inGuide.closest('[id^="guide-"]')).toBeNull();
    }
  });
});
