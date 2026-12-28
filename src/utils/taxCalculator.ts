/**
 * Tax calculator for Uruguayan IT contractors: Unipersonal, SAS con Caja and SAS sin Caja.
 * Yearly values live in ../data/taxParameters. Results are estimates, not accounting advice.
 */
import {
  BFC_VALUE,
  BPC_VALUE,
  BPS,
  CAJA_NOTIONAL_SALARIES,
  CAJA_RATE_BY_YEAR,
  CPE_VALUE,
  DEFAULT_CAJA_CATEGORY,
  DIVIDEND_TAX_RATE,
  FONASA,
  IRAE_RATE,
  IRPF_BRACKETS,
  IRPF_DEDUCTIONS,
  NOTIONAL_INCOME_SHARE,
  SAS_FONASA_AMOUNTS,
  SAS_MIN_BFC,
  SOLIDARITY_FUND,
  UNIPERSONAL_MIN_BFC,
  VAT_RATE,
} from '../data/taxParameters';

// ============================================
// TYPES & INTERFACES
// ============================================

export type TaxRegime = 'unipersonal' | 'sas-con-caja' | 'sas-sin-caja';
export type IraeExemption = 'none' | 'full';
export type CareerDuration = 'under4' | 'fourPlus' | 'udelar5plus';

/** Family situation affects FONASA, IRPF deductions and Fondo de Solidaridad */
export interface FamilySituation {
  hasSpouse: boolean;
  childrenCount: number;
  disabledChildrenCount: number;
  /** Year of university graduation (0 = not applicable / not a graduate) */
  graduationYear: number;
  careerDuration?: CareerDuration;
}

export const DEFAULT_FAMILY: FamilySituation = {
  hasSpouse: false,
  childrenCount: 0,
  disabledChildrenCount: 0,
  graduationYear: 0,
  careerDuration: 'fourPlus',
};

export interface TaxCalculationInput {
  /** Monthly billing without VAT */
  incomeUsd: number;
  exchangeRate: number;
  clientType: 'local' | 'exterior';
  regime: TaxRegime;
  useAccountant: boolean;
  useEscribana: boolean;
  useFacturacion: boolean;
  accountantCost?: number;
  escribanaCost?: number;
  facturacionCost?: number;
  family?: FamilySituation;
  /** IRAE exemption for software exports (SAS only, default 'none') */
  iraeExemption?: IraeExemption;
  /** Custom BPC value (defaults to DEFAULT_BPC_2026) */
  bpc?: number;
  /** BPS notional category in BFC (Unipersonal default 11, SAS sin Caja default and minimum 15) */
  bpsCategoryBfc?: number;
  /** Caja Profesional category, 1 to 10 (default 2) */
  cajaCategory?: number;
  hasOtherFonasaCoverage?: boolean;
  /** Calculation year (default: current calendar year) */
  year?: number;
}

export interface TaxCalculationResult {
  incomeUyu: number;
  /** bpsAmount plus fonasaAmount */
  bpsFonasa: number;
  cajaProfesional: number;
  irpf: number;
  irae: number;
  dividendTax: number;
  vat: number;
  deductibleExpenses: number;
  netUyu: number;
  netUsd: number;
  accountantCost: number;
  facturacionCost: number;
  /** One-off SAS cost, not part of the monthly net */
  escribanaOneOff: number;
  /** Includes the additional */
  fondoSolidaridad: number;
  /** Applied IRPF bracket info: { rate, upper limit in BPCs (0 = no limit) } */
  appliedIrpfBracket?: { rate: number; limitBpc: number; label: string };
  /** FONASA rate (Unipersonal only; the minimum amount may exceed it) */
  fonasaRate?: number;
  /** Retirement plus FRL rate over the notional category */
  bpsRate?: number;
  /** Retirement plus FRL */
  bpsAmount?: number;
  fonasaAmount?: number;
  /** Effective tax rate as percentage (totalTaxes / grossUyu * 100) */
  effectiveTaxRate?: number;
  iraeExemptionApplied?: IraeExemption;
  familyDetail?: {
    hasSpouse: boolean;
    childrenCount: number;
    disabledChildrenCount: number;
    spouseSurcharge?: number;
    childrenSurcharge?: number;
    disabledChildrenSurcharge?: number;
    childDeduction?: number;
    disabledChildDeduction?: number;
  };
}

export interface ReverseCalculationInput extends Omit<TaxCalculationInput, 'incomeUsd'> {
  targetNetUsd: number;
}

export interface ReverseCalculationResult extends TaxCalculationResult {
  requiredGrossUsd: number;
  requiredGrossUyu: number;
  estimatedTaxes: number;
}

type EngineInput = Omit<TaxCalculationInput, 'incomeUsd'>;

export const DEFAULT_BPC_2026 = BPC_VALUE;

export function resolveBpc(customBpc?: number): number {
  return customBpc && customBpc > 0 ? customBpc : DEFAULT_BPC_2026;
}

// ============================================
// INPUT VALIDATION
// ============================================

function assertFinite(name: string, value: number | undefined): void {
  if (value !== undefined && !Number.isFinite(value)) {
    throw new Error(`${name} must be a finite number`);
  }
}

function validateCommonInput(input: EngineInput): void {
  assertFinite('exchangeRate', input.exchangeRate);
  if (input.exchangeRate <= 0) {
    throw new Error('exchangeRate must be positive');
  }
  for (const name of ['accountantCost', 'escribanaCost', 'facturacionCost'] as const) {
    assertFinite(name, input[name]);
    if ((input[name] ?? 0) < 0) {
      throw new Error(`${name} cannot be negative`);
    }
  }
  assertFinite('bpc', input.bpc);
  assertFinite('bpsCategoryBfc', input.bpsCategoryBfc);
  assertFinite('year', input.year);
  assertFinite('cajaCategory', input.cajaCategory);
  const category = input.cajaCategory ?? DEFAULT_CAJA_CATEGORY;
  if (!Number.isInteger(category) || category < 1 || category > CAJA_NOTIONAL_SALARIES.length) {
    throw new Error(`cajaCategory must be an integer from 1 to ${CAJA_NOTIONAL_SALARIES.length}`);
  }
  assertFinite('childrenCount', input.family?.childrenCount);
  assertFinite('disabledChildrenCount', input.family?.disabledChildrenCount);
  assertFinite('graduationYear', input.family?.graduationYear);
}

// ============================================
// CONTRIBUTIONS
// ============================================

export function calculateVAT(incomeUyu: number, clientType: 'local' | 'exterior'): number {
  if (incomeUyu <= 0) return 0;
  if (clientType === 'exterior') return 0;
  return Math.round(incomeUyu * VAT_RATE);
}

/**
 * Monthly Fondo de Solidaridad, including the additional.
 * Depends on career duration and years since graduation; income only decides whether it is paid.
 */
export function calculateFondoSolidaridad(
  grossUyu: number,
  graduate: Pick<FamilySituation, 'graduationYear' | 'careerDuration'>,
  year: number = new Date().getFullYear(),
  bpc?: number,
): number {
  const resolvedBpc = resolveBpc(bpc);
  if (graduate.graduationYear <= 0) return 0;
  const years = year - graduate.graduationYear;
  if (years < SOLIDARITY_FUND.firstYear || years >= SOLIDARITY_FUND.endYear) return 0;

  const career = graduate.careerDuration ?? 'fourPlus';
  const stages = SOLIDARITY_FUND.annualBpc[career] ?? SOLIDARITY_FUND.annualBpc.fourPlus;
  let annualBpc = 0;
  if (grossUyu > SOLIDARITY_FUND.minIncomeBpc * resolvedBpc) {
    annualBpc += years >= SOLIDARITY_FUND.secondStageYear ? stages.second : stages.first;
  }
  if (career === 'udelar5plus' && grossUyu > SOLIDARITY_FUND.additionalMinIncomeBpc * resolvedBpc) {
    annualBpc += SOLIDARITY_FUND.additionalAnnualBpc;
  }
  return Math.round((annualBpc * resolvedBpc) / 12);
}

function hasChildren(family: FamilySituation): boolean {
  return family.childrenCount > 0 || family.disabledChildrenCount > 0;
}

/** Unipersonal FONASA rate. The children surcharge is flat, whatever their number. */
export function calculateFonasaRate(grossUyu: number, family: FamilySituation, bpc?: number): number {
  const base = grossUyu * NOTIONAL_INCOME_SHARE;
  if (base <= FONASA.lowIncomeLimitBpc * resolveBpc(bpc)) {
    return family.hasSpouse ? FONASA.low.spouse : FONASA.low.base;
  }
  if (family.hasSpouse) return hasChildren(family) ? FONASA.high.spouseAndChildren : FONASA.high.spouse;
  return hasChildren(family) ? FONASA.high.children : FONASA.high.base;
}

function calculateFonasaAmount(grossUyu: number, family: FamilySituation, input: EngineInput): number {
  if (grossUyu <= 0) return 0;
  const covered = input.hasOtherFonasaCoverage === true;

  if (input.regime === 'sas-sin-caja') {
    if (covered) return 0;
    if (family.hasSpouse) {
      return hasChildren(family) ? SAS_FONASA_AMOUNTS.spouseAndChildren : SAS_FONASA_AMOUNTS.spouse;
    }
    return hasChildren(family) ? SAS_FONASA_AMOUNTS.children : SAS_FONASA_AMOUNTS.base;
  }

  const amount = Math.round(grossUyu * NOTIONAL_INCOME_SHARE * calculateFonasaRate(grossUyu, family, input.bpc));
  return covered ? amount : Math.max(amount, Math.round(FONASA.minimumCpeShare * CPE_VALUE));
}

function calculateCaja(year: number, category: number): number {
  // Years before the first entry use its rate
  const entry = CAJA_RATE_BY_YEAR.find((r) => year >= r.fromYear) ?? CAJA_RATE_BY_YEAR[CAJA_RATE_BY_YEAR.length - 1];
  return Math.round(CAJA_NOTIONAL_SALARIES[category - 1] * entry.rate);
}

// ============================================
// IRPF
// ============================================

/** Bracket of an IRPF taxable base (70% of gross) */
export function getIrpfBracket(taxableIncome: number, bpc?: number): { rate: number; limitBpc: number; label: string } {
  const incomeInBpc = taxableIncome / resolveBpc(bpc);
  const index = IRPF_BRACKETS.findIndex((bracket) => incomeInBpc <= bracket.limitBpc);
  const { limitBpc, rate } = IRPF_BRACKETS[index];
  const from = index === 0 ? 0 : IRPF_BRACKETS[index - 1].limitBpc;
  const range = limitBpc === Infinity ? `${from}+` : `${from}-${limitBpc}`;
  return {
    rate,
    limitBpc: limitBpc === Infinity ? 0 : limitBpc,
    label: `${range} BPC (${Math.round(rate * 100)}%)`,
  };
}

function applyIrpfScale(taxableIncome: number, bpc: number): number {
  let tax = 0;
  let previousLimit = 0;
  for (const bracket of IRPF_BRACKETS) {
    if (taxableIncome <= previousLimit) break;
    const limit = bracket.limitBpc * bpc;
    tax += (Math.min(taxableIncome, limit) - previousLimit) * bracket.rate;
    previousLimit = limit;
  }
  return tax;
}

// ============================================
// FORWARD CALCULATION
// ============================================

/** Every tax rule, for a gross in UYU. The net is not clamped, so the reverse search can use it. */
function evaluate(input: EngineInput, incomeUyu: number): TaxCalculationResult {
  const { regime } = input;
  if (regime !== 'unipersonal' && regime !== 'sas-con-caja' && regime !== 'sas-sin-caja') {
    throw new Error(`Unknown regime: ${regime}`);
  }
  const bpc = resolveBpc(input.bpc);
  const year = input.year ?? new Date().getFullYear();
  const family = input.family ?? DEFAULT_FAMILY;
  const isUnipersonal = regime === 'unipersonal';
  const earns = incomeUyu > 0;

  const accountantCost = input.useAccountant ? (input.accountantCost ?? 5000) : 0;
  const facturacionCost = input.useFacturacion ? (input.facturacionCost ?? 3000) : 0;
  const escribanaOneOff = !isUnipersonal && input.useEscribana ? (input.escribanaCost ?? 8000) : 0;
  const services = accountantCost + facturacionCost;

  let bpsRate: number | undefined;
  let bpsAmount: number | undefined;
  let fonasaAmount: number | undefined;
  let notionalBase = 0;
  let cajaProfesional = 0;

  if (regime === 'sas-con-caja') {
    cajaProfesional = earns ? calculateCaja(year, input.cajaCategory ?? DEFAULT_CAJA_CATEGORY) : 0;
  } else {
    const minimumBfc = isUnipersonal ? UNIPERSONAL_MIN_BFC : SAS_MIN_BFC;
    const categoryBfc = Math.max(minimumBfc, input.bpsCategoryBfc ?? minimumBfc);
    notionalBase = earns ? categoryBfc * BFC_VALUE : 0;
    bpsRate = BPS.retirementRate + BPS.frlRate;
    bpsAmount = Math.round(notionalBase * bpsRate);
    fonasaAmount = calculateFonasaAmount(incomeUyu, family, input);
  }
  const bpsFonasa = (bpsAmount ?? 0) + (fonasaAmount ?? 0);

  const iraeExemption: IraeExemption = input.iraeExemption === 'full' ? 'full' : 'none';
  const childDeduction = (family.childrenCount * IRPF_DEDUCTIONS.childBpcPerYear * bpc) / 12;
  const disabledChildDeduction = (family.disabledChildrenCount * IRPF_DEDUCTIONS.disabledChildBpcPerYear * bpc) / 12;

  let fondoSolidaridad = 0;
  let irpf = 0;
  let irae = 0;
  let dividendTax = 0;
  let appliedIrpfBracket: TaxCalculationResult['appliedIrpfBracket'];

  if (isUnipersonal) {
    if (earns) {
      fondoSolidaridad = calculateFondoSolidaridad(incomeUyu, family, year, bpc);
      const taxableIncome = incomeUyu * NOTIONAL_INCOME_SHARE;
      const deductions =
        notionalBase * (BPS.personalRetirementRate + BPS.frlRate) +
        (fonasaAmount ?? 0) +
        fondoSolidaridad +
        childDeduction +
        disabledChildDeduction;
      const deductionRate =
        incomeUyu > IRPF_DEDUCTIONS.highIncomeLimitBpc * bpc ? IRPF_DEDUCTIONS.highIncomeRate : IRPF_DEDUCTIONS.rate;
      irpf = Math.max(0, Math.round(applyIrpfScale(taxableIncome, bpc) - deductions * deductionRate));
      if (irpf > 0) appliedIrpfBracket = getIrpfBracket(taxableIncome, bpc);
    }
  } else if (iraeExemption === 'none') {
    const profit = incomeUyu - services;
    irae = Math.round(Math.max(0, profit) * IRAE_RATE);
    dividendTax = Math.round(Math.max(0, profit - bpsFonasa - cajaProfesional - irae) * DIVIDEND_TAX_RATE);
  }

  const netUyu = incomeUyu - bpsFonasa - cajaProfesional - irpf - irae - dividendTax - fondoSolidaridad - services;

  let familyDetail: TaxCalculationResult['familyDetail'];
  if (regime !== 'sas-con-caja' && (family.hasSpouse || hasChildren(family))) {
    const surcharge = (without: Partial<FamilySituation>) =>
      (fonasaAmount ?? 0) - calculateFonasaAmount(incomeUyu, { ...family, ...without }, input);
    const childrenSurcharge = surcharge({ childrenCount: 0, disabledChildrenCount: 0 });
    familyDetail = {
      hasSpouse: family.hasSpouse,
      childrenCount: family.childrenCount,
      disabledChildrenCount: family.disabledChildrenCount,
      spouseSurcharge: family.hasSpouse ? surcharge({ hasSpouse: false }) : undefined,
      childrenSurcharge: family.childrenCount > 0 ? childrenSurcharge : undefined,
      // The surcharge is flat: it is on the disabled line only when there are no other children
      disabledChildrenSurcharge:
        family.childrenCount === 0 && family.disabledChildrenCount > 0 ? childrenSurcharge : undefined,
      childDeduction: isUnipersonal && family.childrenCount > 0 ? Math.round(childDeduction) : undefined,
      disabledChildDeduction:
        isUnipersonal && family.disabledChildrenCount > 0 ? Math.round(disabledChildDeduction) : undefined,
    };
  }

  return {
    incomeUyu,
    bpsFonasa,
    cajaProfesional,
    irpf,
    irae,
    dividendTax,
    vat: calculateVAT(incomeUyu, input.clientType),
    deductibleExpenses: isUnipersonal ? 0 : services,
    netUyu,
    netUsd: Math.round(netUyu / input.exchangeRate),
    accountantCost,
    facturacionCost,
    escribanaOneOff,
    fondoSolidaridad,
    appliedIrpfBracket,
    fonasaRate: isUnipersonal ? calculateFonasaRate(incomeUyu, family, bpc) : undefined,
    bpsRate,
    bpsAmount,
    fonasaAmount,
    effectiveTaxRate: effectiveTaxRate(incomeUyu, {
      bpsFonasa,
      cajaProfesional,
      irpf,
      irae,
      dividendTax,
      fondoSolidaridad,
    }),
    iraeExemptionApplied: !isUnipersonal && iraeExemption === 'full' ? iraeExemption : undefined,
    familyDetail,
  };
}

function clampNet(result: TaxCalculationResult): TaxCalculationResult {
  return { ...result, netUyu: Math.max(0, result.netUyu), netUsd: Math.max(0, result.netUsd) };
}

// ============================================
// REVERSE CALCULATION
// ============================================

/**
 * Smallest integer gross whose net reaches the target. The net only drops right after the BPC
 * thresholds, so each segment between them is searched in ascending order.
 */
function findRequiredGross(input: EngineInput, targetNetUyu: number): number {
  const reaches = (gross: number) => evaluate(input, gross).netUyu >= targetNetUyu - 0.5;
  if (reaches(0)) return 0;

  const bisect = (below: number, reaching: number): number => {
    while (reaching - below > 1) {
      const middle = Math.floor((below + reaching) / 2);
      if (reaches(middle)) reaching = middle;
      else below = middle;
    }
    return reaching;
  };

  const bpc = resolveBpc(input.bpc);
  const thresholds = [
    (FONASA.lowIncomeLimitBpc * bpc) / NOTIONAL_INCOME_SHARE,
    SOLIDARITY_FUND.additionalMinIncomeBpc * bpc,
    SOLIDARITY_FUND.minIncomeBpc * bpc,
    IRPF_DEDUCTIONS.highIncomeLimitBpc * bpc,
  ].map(Math.floor);

  let below = 0;
  for (const threshold of thresholds) {
    if (reaches(threshold)) return bisect(below, threshold);
    below = threshold;
  }

  let above = below * 2 + 1;
  while (!reaches(above)) {
    below = above;
    above *= 2;
    if (above > Number.MAX_SAFE_INTEGER) {
      throw new Error('targetNetUsd is too large');
    }
  }
  return bisect(below, above);
}

// ============================================
// EFFECTIVE TAX RATE UTILITY
// ============================================

interface TaxAmounts {
  bpsFonasa: number;
  cajaProfesional: number;
  irpf: number;
  irae: number;
  dividendTax?: number;
  fondoSolidaridad: number;
}

function totalTaxes(taxes: TaxAmounts): number {
  return (
    taxes.bpsFonasa +
    taxes.cajaProfesional +
    taxes.irpf +
    taxes.irae +
    (taxes.dividendTax ?? 0) +
    taxes.fondoSolidaridad
  );
}

/** Total taxes / grossUyu * 100, rounded to 1 decimal */
export function effectiveTaxRate(grossUyu: number, taxes: TaxAmounts): number {
  if (grossUyu <= 0) return 0;
  return Math.round((totalTaxes(taxes) / grossUyu) * 100 * 10) / 10;
}

// ============================================
// MAIN EXPORTS (Regime-agnostic)
// ============================================

export function calculateNet(input: TaxCalculationInput): TaxCalculationResult {
  assertFinite('incomeUsd', input.incomeUsd);
  if (input.incomeUsd < 0) {
    throw new Error('incomeUsd cannot be negative');
  }
  validateCommonInput(input);
  return clampNet(evaluate(input, Math.round(input.incomeUsd * input.exchangeRate)));
}

/** Gross income required to reach a desired monthly net */
export function reverseCalculate(params: ReverseCalculationInput): ReverseCalculationResult {
  assertFinite('targetNetUsd', params.targetNetUsd);
  if (params.targetNetUsd < 0) {
    throw new Error('targetNetUsd cannot be negative');
  }
  validateCommonInput(params);

  const grossUyu = findRequiredGross(params, params.targetNetUsd * params.exchangeRate);
  const result = clampNet(evaluate(params, grossUyu));
  return {
    ...result,
    requiredGrossUsd: Math.round((grossUyu / params.exchangeRate) * 100) / 100,
    requiredGrossUyu: grossUyu,
    estimatedTaxes: totalTaxes(result),
  };
}

export function compareRegimes(input: Omit<TaxCalculationInput, 'regime'>): TaxCalculationResult[] {
  const regimes: TaxRegime[] = ['unipersonal', 'sas-con-caja', 'sas-sin-caja'];
  return regimes.map((regime) => calculateNet({ ...input, regime }));
}
