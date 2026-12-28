import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  calculateNet,
  reverseCalculate,
  compareRegimes,
  calculateVAT,
  calculateFondoSolidaridad,
  calculateFonasaRate,
  getIrpfBracket,
  effectiveTaxRate,
  resolveBpc,
  DEFAULT_BPC_2026,
  DEFAULT_FAMILY,
  type TaxCalculationInput,
  type ReverseCalculationInput,
  type TaxRegime,
  type FamilySituation,
  type IraeExemption,
} from '../taxCalculator';

// Every input injects a year, so no result depends on today's date.
const REGIMES: TaxRegime[] = ['unipersonal', 'sas-con-caja', 'sas-sin-caja'];

function makeInput(overrides: Partial<TaxCalculationInput> = {}): TaxCalculationInput {
  return {
    incomeUsd: 5000,
    exchangeRate: 40,
    clientType: 'exterior',
    regime: 'unipersonal',
    useAccountant: false,
    useEscribana: false,
    useFacturacion: false,
    year: 2026,
    ...overrides,
  };
}

/** Gross expressed directly in UYU */
function at(grossUyu: number, overrides: Partial<TaxCalculationInput> = {}) {
  return calculateNet(makeInput({ incomeUsd: grossUyu, exchangeRate: 1, ...overrides }));
}

function makeReverse(overrides: Partial<ReverseCalculationInput> = {}): ReverseCalculationInput {
  return {
    targetNetUsd: 3000,
    exchangeRate: 40,
    clientType: 'exterior',
    regime: 'unipersonal',
    useAccountant: false,
    useEscribana: false,
    useFacturacion: false,
    year: 2026,
    ...overrides,
  };
}

function family(overrides: Partial<FamilySituation> = {}): FamilySituation {
  return { ...DEFAULT_FAMILY, ...overrides };
}

describe('golden values (rate 40, exterior, no services, default category, 2026)', () => {
  it.each([
    [3000, 5144, 3706, 106556],
    [5000, 6300, 15347, 173759],
    [8000, 10080, 35386, 269940],
  ])('unipersonal single at USD %i', (incomeUsd, fonasa, irpf, net) => {
    const r = calculateNet(makeInput({ incomeUsd }));
    expect(r).toMatchObject({
      bpsAmount: 4594,
      fonasaAmount: fonasa,
      bpsFonasa: 4594 + fonasa,
      irpf,
      netUyu: net,
      fondoSolidaridad: 0,
      dividendTax: 0,
      escribanaOneOff: 0,
    });
  });

  it('unipersonal with spouse and 2 children at 200000', () => {
    const r = calculateNet(makeInput({ family: family({ hasSpouse: true, childrenCount: 2 }) }));
    expect(r).toMatchObject({ fonasaAmount: 11200, irpf: 13125, netUyu: 171081 });
  });

  it('SAS sin Caja at 200000', () => {
    const r = calculateNet(makeInput({ regime: 'sas-sin-caja' }));
    expect(r).toMatchObject({
      bpsAmount: 6265,
      fonasaAmount: 4239,
      bpsFonasa: 10504,
      cajaProfesional: 0,
      irpf: 0,
      irae: 50000,
      dividendTax: 9765,
      netUyu: 129731,
      netUsd: 3243,
      effectiveTaxRate: 35.1,
    });
  });

  it('SAS sin Caja at 200000 with full exemption', () => {
    const r = calculateNet(makeInput({ regime: 'sas-sin-caja', iraeExemption: 'full' }));
    expect(r).toMatchObject({
      irae: 0,
      dividendTax: 0,
      netUyu: 189496,
      iraeExemptionApplied: 'full',
    });
  });

  it('SAS con Caja at 200000', () => {
    const r = calculateNet(makeInput({ regime: 'sas-con-caja' }));
    expect(r).toMatchObject({
      cajaProfesional: 13441,
      bpsFonasa: 0,
      irae: 50000,
      dividendTax: 9559,
      netUyu: 127000,
    });
  });
});

describe('S2 unipersonal retirement', () => {
  it('does not depend on billing', () => {
    expect(at(1000).bpsAmount).toBe(4594);
    expect(at(900000).bpsAmount).toBe(4594);
    expect(at(200000).bpsRate).toBeCloseTo(0.226, 10);
  });

  it('uses the selected category', () => {
    expect(at(200000, { bpsCategoryBfc: 15 }).bpsAmount).toBe(6265);
  });

  it('never goes below the 11 BFC minimum', () => {
    expect(at(200000, { bpsCategoryBfc: 5 }).bpsAmount).toBe(4594);
  });
});

describe('S3 unipersonal FONASA', () => {
  const covered = { hasOtherFonasaCoverage: true };

  it('changes rate just above a base of 2.5 BPC', () => {
    expect(at(24514, covered)).toMatchObject({ fonasaAmount: 515, fonasaRate: 0.03 });
    expect(at(24515, covered)).toMatchObject({ fonasaAmount: 772, fonasaRate: 0.045 });
  });

  it('adds only the spouse below 2.5 BPC', () => {
    expect(calculateFonasaRate(24514, family({ hasSpouse: true }))).toBe(0.05);
    expect(calculateFonasaRate(24514, family({ childrenCount: 3 }))).toBe(0.03);
    expect(calculateFonasaRate(24514, family({ hasSpouse: true, childrenCount: 1 }))).toBe(0.05);
  });

  it.each([
    ['single', family(), 6300],
    ['one child', family({ childrenCount: 1 }), 8400],
    ['three children', family({ childrenCount: 3 }), 8400],
    ['disabled child', family({ disabledChildrenCount: 1 }), 8400],
    ['both kinds of children', family({ childrenCount: 2, disabledChildrenCount: 1 }), 8400],
    ['spouse', family({ hasSpouse: true }), 9100],
    ['spouse and children', family({ hasSpouse: true, childrenCount: 4 }), 11200],
  ])('charges a flat family rate: %s', (_name, fam, expected) => {
    expect(at(200000, { family: fam }).fonasaAmount).toBe(expected);
  });

  it('has no cap', () => {
    expect(at(1000000).fonasaAmount).toBe(31500);
  });

  it('applies the minimum unless there is other coverage', () => {
    expect(at(120000).fonasaAmount).toBe(5144);
    expect(at(120000, covered).fonasaAmount).toBe(3780);
  });

  it('reports the family surcharges actually paid', () => {
    const r = at(200000, { family: family({ hasSpouse: true, childrenCount: 2 }) });
    expect(r.familyDetail).toMatchObject({
      spouseSurcharge: 2800,
      childrenSurcharge: 2100,
      childDeduction: 22880,
    });
  });
});

describe('S3 zero income', () => {
  it.each(REGIMES)('charges nothing in %s', (regime) => {
    const r = calculateNet(
      makeInput({
        regime,
        incomeUsd: 0,
        family: family({ graduationYear: 2018, careerDuration: 'udelar5plus' }),
      }),
    );
    expect(r).toMatchObject({
      bpsFonasa: 0,
      cajaProfesional: 0,
      irpf: 0,
      irae: 0,
      dividendTax: 0,
      fondoSolidaridad: 0,
      netUyu: 0,
      netUsd: 0,
      effectiveTaxRate: 0,
    });
  });
});

describe('S4 unipersonal IRPF', () => {
  it('uses 14% up to a gross of 15 BPC and 8% above', () => {
    expect(at(102960).irpf).toBe(1424);
    expect(at(102961).irpf).toBe(1917);
  });

  it('counts disabled children double as a deduction', () => {
    expect(at(320000, { family: family({ disabledChildrenCount: 1 }) }).irpf).toBe(33286);
  });

  it('deducts the Fondo de Solidaridad', () => {
    expect(at(200000, { family: family({ graduationYear: 2020 }) })).toMatchObject({
      fondoSolidaridad: 572,
      irpf: 15301,
    });
  });

  it('is never negative and reports no bracket when zero', () => {
    const r = at(60000);
    expect(r.irpf).toBe(0);
    expect(r.appliedIrpfBracket).toBeUndefined();
  });

  it('reports the bracket of 70% of gross', () => {
    expect(at(200000).appliedIrpfBracket).toMatchObject({ rate: 0.24, limitBpc: 30 });
  });
});

describe('S5 Fondo de Solidaridad', () => {
  const fondo = (years: number, careerDuration?: FamilySituation['careerDuration'], gross = 200000) =>
    calculateFondoSolidaridad(gross, { graduationYear: 2040 - years, careerDuration }, 2040);

  it.each([
    [4, 0, 0, 0],
    [5, 286, 572, 1049],
    [9, 286, 572, 1049],
    [10, 572, 1144, 1621],
    [29, 572, 1144, 1621],
    [30, 0, 0, 0],
  ])('year %i since graduation', (years, under4, fourPlus, udelar) => {
    expect(fondo(years, 'under4')).toBe(under4);
    expect(fondo(years, 'fourPlus')).toBe(fourPlus);
    expect(fondo(years, 'udelar5plus')).toBe(udelar);
  });

  it('defaults to fourPlus', () => {
    expect(fondo(6)).toBe(572);
  });

  it('needs a gross above 8 BPC, and above 6 BPC for the additional', () => {
    expect(fondo(6, 'fourPlus', 54912)).toBe(0);
    expect(fondo(6, 'fourPlus', 54913)).toBe(572);
    expect(fondo(6, 'udelar5plus', 41184)).toBe(0);
    expect(fondo(6, 'udelar5plus', 41185)).toBe(477);
    expect(fondo(6, 'udelar5plus', 54913)).toBe(1049);
  });

  it('is 0 for non graduates', () => {
    expect(calculateFondoSolidaridad(500000, { graduationYear: 0 }, 2040)).toBe(0);
  });

  it('uses the injected year in calculateNet', () => {
    const fam = family({ graduationYear: 2022 });
    expect(at(200000, { family: fam, year: 2026 }).fondoSolidaridad).toBe(0);
    expect(at(200000, { family: fam, year: 2027 }).fondoSolidaridad).toBe(572);
  });

  it.each(['sas-con-caja', 'sas-sin-caja'] as const)('does not apply to %s', (regime) => {
    expect(at(200000, { regime, family: family({ graduationYear: 2018 }) }).fondoSolidaridad).toBe(0);
  });
});

describe('S6 SAS sin Caja contributions', () => {
  const sas = { regime: 'sas-sin-caja' as const };

  it.each([
    ['single', family(), 4239],
    ['children', family({ childrenCount: 3 }), 4908],
    ['disabled child', family({ disabledChildrenCount: 1 }), 4908],
    ['spouse', family({ hasSpouse: true }), 5131],
    ['spouse and children', family({ hasSpouse: true, childrenCount: 1 }), 5800],
  ])('charges fixed FONASA: %s', (_name, fam, expected) => {
    for (const gross of [30000, 900000]) {
      expect(at(gross, { ...sas, family: fam })).toMatchObject({ fonasaAmount: expected, bpsAmount: 6265 });
    }
  });

  it('charges no FONASA with other coverage', () => {
    expect(at(200000, { ...sas, hasOtherFonasaCoverage: true })).toMatchObject({
      fonasaAmount: 0,
      bpsFonasa: 6265,
    });
  });

  it('keeps the category at 15 BFC or above', () => {
    expect(at(200000, { ...sas, bpsCategoryBfc: 11 }).bpsAmount).toBe(6265);
    expect(at(200000, { ...sas, bpsCategoryBfc: 20 }).bpsAmount).toBe(8353);
  });

  it('reports family surcharges without IRPF deductions', () => {
    const r = at(200000, { ...sas, family: family({ hasSpouse: true, childrenCount: 1 }) });
    expect(r.familyDetail).toMatchObject({ spouseSurcharge: 892, childrenSurcharge: 669 });
    expect(r.familyDetail?.childDeduction).toBeUndefined();
  });
});

describe('S7 SAS con Caja', () => {
  const caja = (overrides: Partial<TaxCalculationInput>) =>
    at(200000, { regime: 'sas-con-caja', ...overrides }).cajaProfesional;

  it.each([
    [2026, 13441],
    [2027, 14096],
    [2028, 14752],
    [2031, 14752],
  ])('uses the rate of %i', (year, expected) => {
    expect(caja({ year })).toBe(expected);
  });

  it('uses the selected category', () => {
    expect(caja({ cajaCategory: 1 })).toBe(7105);
    expect(caja({ cajaCategory: 10 })).toBe(37314);
  });

  it('does not depend on billing', () => {
    expect(at(30000, { regime: 'sas-con-caja' }).cajaProfesional).toBe(13441);
  });

  it.each([0, 11, 2.5])('rejects category %s', (cajaCategory) => {
    expect(() => caja({ cajaCategory })).toThrow('cajaCategory');
  });

  describe('default year', () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it('is the current calendar year', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2028, 5, 15));
      expect(caja({ year: undefined })).toBe(14752);
    });
  });
});

describe('S8 IRAE and dividends', () => {
  const services = { useAccountant: true, useFacturacion: true };

  it('deducts services but not contributions from IRAE', () => {
    expect(at(200000, { regime: 'sas-con-caja', ...services })).toMatchObject({
      deductibleExpenses: 8000,
      irae: 48000,
      dividendTax: 9139,
      netUyu: 121420,
    });
  });

  it('charges no dividend tax without profit', () => {
    expect(at(10000, { regime: 'sas-con-caja' })).toMatchObject({ dividendTax: 0, netUyu: 0 });
  });

  it.each(['partial', 'whatever'])('reads a stored "%s" exemption as none', (stored) => {
    const overrides = { regime: 'sas-con-caja' as const, iraeExemption: stored as IraeExemption };
    const r = at(200000, overrides);
    expect(r).toMatchObject({ irae: 50000, dividendTax: 9559 });
    expect(r.iraeExemptionApplied).toBeUndefined();
  });

  it('includes dividends in the effective rate', () => {
    const base = { bpsFonasa: 0, cajaProfesional: 0, irpf: 0, irae: 100, fondoSolidaridad: 0 };
    expect(effectiveTaxRate(1000, base)).toBe(10);
    expect(effectiveTaxRate(1000, { ...base, dividendTax: 50 })).toBe(15);
  });
});

describe('S9 escribana', () => {
  it.each(['sas-con-caja', 'sas-sin-caja'] as const)('is a one-off outside the net in %s', (regime) => {
    const without = at(200000, { regime });
    const withIt = at(200000, { regime, useEscribana: true });
    expect(withIt).toMatchObject({
      escribanaOneOff: 8000,
      netUyu: without.netUyu,
      irae: without.irae,
      deductibleExpenses: 0,
    });
    expect(at(200000, { regime, useEscribana: true, escribanaCost: 12345 }).escribanaOneOff).toBe(12345);
    expect(without.escribanaOneOff).toBe(0);
  });

  it('is ignored for unipersonal', () => {
    const r = at(200000, { useEscribana: true });
    expect(r.escribanaOneOff).toBe(0);
    expect(r.netUyu).toBe(at(200000).netUyu);
  });
});

describe('service costs', () => {
  it('uses defaults and custom values, and subtracts them from the net', () => {
    const defaults = at(200000, { useAccountant: true, useFacturacion: true });
    expect(defaults).toMatchObject({ accountantCost: 5000, facturacionCost: 3000, netUyu: 173759 - 8000 });

    const custom = at(200000, {
      useAccountant: true,
      useFacturacion: true,
      accountantCost: 7000,
      facturacionCost: 4500,
    });
    expect(custom).toMatchObject({ accountantCost: 7000, facturacionCost: 4500, netUyu: 173759 - 11500 });
  });

  it('charges nothing for unused services', () => {
    expect(at(200000, { accountantCost: 7000 })).toMatchObject({ accountantCost: 0, facturacionCost: 0 });
  });
});

describe('VAT', () => {
  it('is 22% for local clients and 0 for exports or no income', () => {
    expect(calculateVAT(100000, 'local')).toBe(22000);
    expect(calculateVAT(100000, 'exterior')).toBe(0);
    expect(calculateVAT(0, 'local')).toBe(0);
  });

  it('does not change the net or the effective rate', () => {
    const local = at(200000, { clientType: 'local' });
    expect(local).toMatchObject({ vat: 44000, netUyu: 173759, effectiveTaxRate: at(200000).effectiveTaxRate });
  });
});

describe('compareRegimes', () => {
  it('returns the three regimes in order', () => {
    const results = compareRegimes(makeInput());
    expect(results.map((r) => r.netUyu)).toEqual([173759, 127000, 129731]);
  });
});

describe('input validation', () => {
  const nonFinite = [NaN, Infinity, -Infinity];
  const fields = [
    'incomeUsd',
    'exchangeRate',
    'accountantCost',
    'escribanaCost',
    'facturacionCost',
    'bpc',
    'bpsCategoryBfc',
    'cajaCategory',
    'year',
  ] as const;

  it.each(fields)('rejects a non-finite %s', (field) => {
    for (const value of nonFinite) {
      expect(() => calculateNet(makeInput({ [field]: value }))).toThrow(field);
    }
  });

  it.each(['childrenCount', 'disabledChildrenCount', 'graduationYear'] as const)('rejects a non-finite %s', (field) => {
    for (const value of nonFinite) {
      expect(() => calculateNet(makeInput({ family: family({ [field]: value }) }))).toThrow(field);
    }
  });

  it.each(['accountantCost', 'escribanaCost', 'facturacionCost'] as const)('rejects a negative %s', (field) => {
    expect(() => calculateNet(makeInput({ [field]: -1 }))).toThrow(`${field} cannot be negative`);
    expect(() => reverseCalculate(makeReverse({ [field]: -1 }))).toThrow(`${field} cannot be negative`);
  });

  it('rejects negative income, non-positive rate and unknown regime', () => {
    expect(() => at(-100)).toThrow('incomeUsd cannot be negative');
    expect(() => calculateNet(makeInput({ exchangeRate: 0 }))).toThrow('exchangeRate must be positive');
    expect(() => calculateNet(makeInput({ exchangeRate: -1 }))).toThrow('exchangeRate must be positive');
    expect(() => calculateNet(makeInput({ regime: 'unknown' as TaxRegime }))).toThrow('Unknown regime');
    expect(() => reverseCalculate(makeReverse({ regime: 'unknown' as TaxRegime }))).toThrow('Unknown regime');
  });

  it('validates the reverse target', () => {
    expect(() => reverseCalculate(makeReverse({ targetNetUsd: -100 }))).toThrow('targetNetUsd cannot be negative');
    for (const value of nonFinite) {
      expect(() => reverseCalculate(makeReverse({ targetNetUsd: value }))).toThrow('targetNetUsd');
      expect(() => reverseCalculate(makeReverse({ exchangeRate: value }))).toThrow('exchangeRate');
    }
  });
});

describe('S10 reverse calculation', () => {
  const scenarios: [string, Partial<TaxCalculationInput>][] = [
    ['unipersonal', {}],
    [
      'unipersonal with family, Fondo and services',
      {
        family: family({ hasSpouse: true, childrenCount: 2, graduationYear: 2015, careerDuration: 'udelar5plus' }),
        useAccountant: true,
        useFacturacion: true,
        useEscribana: true,
      },
    ],
    ['unipersonal with other coverage', { hasOtherFonasaCoverage: true, bpsCategoryBfc: 20 }],
    ['SAS con Caja', { regime: 'sas-con-caja', cajaCategory: 4, year: 2027, useAccountant: true }],
    ['SAS con Caja exempt', { regime: 'sas-con-caja', iraeExemption: 'full' }],
    ['SAS sin Caja', { regime: 'sas-sin-caja', family: family({ hasSpouse: true }), useEscribana: true }],
  ];

  it.each(scenarios)('round trips: %s', (_name, overrides) => {
    for (const targetNetUsd of [500, 1234.56, 2500, 3000, 6000, 20000]) {
      const reverse = reverseCalculate(makeReverse({ ...overrides, targetNetUsd }));
      const { requiredGrossUsd, requiredGrossUyu, estimatedTaxes, ...breakdown } = reverse;
      const forward = calculateNet(makeInput({ ...overrides, incomeUsd: requiredGrossUsd }));

      expect(breakdown).toEqual(forward);
      expect(requiredGrossUyu).toBe(forward.incomeUyu);
      expect(Math.abs(forward.netUyu - targetNetUsd * 40)).toBeLessThanOrEqual(1);
      expect(estimatedTaxes).toBe(
        forward.bpsFonasa +
          forward.cajaProfesional +
          forward.irpf +
          forward.irae +
          forward.dividendTax +
          forward.fondoSolidaridad,
      );
    }
  });

  it.each([
    ['fourPlus at 8 and 15 BPC', { family: family({ graduationYear: 2018 }) }],
    [
      'udelar with spouse and other coverage at 2.5, 6, 8 and 15 BPC',
      {
        hasOtherFonasaCoverage: true,
        family: family({ hasSpouse: true, childrenCount: 1, graduationYear: 2010, careerDuration: 'udelar5plus' }),
      },
    ],
  ] as [string, Partial<TaxCalculationInput>][])('finds the smallest gross near thresholds: %s', (_name, overrides) => {
    const nets: number[] = [];
    for (let gross = 0; gross <= 130000; gross++) nets.push(at(gross, overrides).netUyu);

    const targets: number[] = [];
    for (const threshold of [24515, 41185, 54913, 102961]) {
      // just around the net reached right before and right after each drop
      for (const net of [nets[threshold - 1], nets[threshold]]) {
        targets.push(net - 50, net, net + 50);
      }
    }

    for (const target of targets.filter((t) => t > 0)) {
      const reverse = reverseCalculate(makeReverse({ ...overrides, targetNetUsd: target, exchangeRate: 1 }));
      const smallest = nets.findIndex((net) => net >= target);
      expect(Math.abs(reverse.requiredGrossUyu - smallest)).toBeLessThanOrEqual(2);
      expect(Math.abs(reverse.netUyu - target)).toBeLessThanOrEqual(1);
    }
  });

  it('returns the golden gross for the golden net', () => {
    const r = reverseCalculate(makeReverse({ targetNetUsd: 106556 / 40 }));
    expect(Math.abs(r.requiredGrossUyu - 120000)).toBeLessThanOrEqual(1);
  });

  it('returns zero gross for a zero target without costs', () => {
    for (const regime of REGIMES) {
      expect(reverseCalculate(makeReverse({ regime, targetNetUsd: 0 }))).toMatchObject({
        requiredGrossUyu: 0,
        requiredGrossUsd: 0,
        estimatedTaxes: 0,
        netUyu: 0,
      });
    }
  });

  it.each(REGIMES)('covers the costs for a zero target in %s', (regime) => {
    const overrides = { regime, useAccountant: true };
    const r = reverseCalculate(makeReverse({ ...overrides, targetNetUsd: 0 }));
    expect(r.requiredGrossUyu).toBeGreaterThan(5000);
    expect(r.netUyu).toBeLessThanOrEqual(1);
    expect(Math.abs(r.requiredGrossUyu - r.estimatedTaxes - r.accountantCost)).toBeLessThanOrEqual(1);
  });

  it('terminates for large targets and rejects unreachable ones', () => {
    const r = reverseCalculate(makeReverse({ targetNetUsd: 1e9 }));
    expect(Math.abs(r.netUyu - 4e10)).toBeLessThanOrEqual(1);
    expect(() => reverseCalculate(makeReverse({ targetNetUsd: 1e300 }))).toThrow('targetNetUsd is too large');
  });
});

describe('custom BPC', () => {
  const bpc = 8000;

  it('falls back to the default', () => {
    expect(resolveBpc()).toBe(DEFAULT_BPC_2026);
    expect(resolveBpc(0)).toBe(DEFAULT_BPC_2026);
    expect(resolveBpc(7000)).toBe(7000);
    expect(at(200000, { bpc: DEFAULT_BPC_2026 })).toEqual(at(200000));
  });

  it('shifts the IRPF scale and the 15 BPC deduction rate', () => {
    expect(getIrpfBracket(50000).rate).toBe(0.1);
    expect(getIrpfBracket(50000, bpc).rate).toBe(0);
    // 110000 is above 15 x 6864 and below 15 x 8000
    expect(at(110000, { bpc })).toMatchObject({ irpf: 950 });
  });

  it('shifts the FONASA 2.5 BPC threshold', () => {
    expect(calculateFonasaRate(25000, family())).toBe(0.045);
    expect(calculateFonasaRate(25000, family(), bpc)).toBe(0.03);
  });

  it('shifts the Fondo thresholds and amounts', () => {
    const fam = { graduationYear: 2018 };
    expect(calculateFondoSolidaridad(60000, fam, 2026)).toBe(572);
    expect(calculateFondoSolidaridad(60000, fam, 2026, bpc)).toBe(0);
    expect(calculateFondoSolidaridad(200000, fam, 2026, bpc)).toBe(667);
  });

  it('shifts child deductions', () => {
    const fam = family({ childrenCount: 1 });
    expect(at(200000, { bpc, family: fam }).familyDetail?.childDeduction).toBe(13333);
  });
});
