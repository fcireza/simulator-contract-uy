/** Every yearly value of the Uruguayan tax rules. Amounts are monthly UYU unless noted. */

export const TAX_YEAR = 2026;

export const BPC_VALUE = 6864;
export const BFC_VALUE = 1847.96;
export const CPE_VALUE = 6858;

export const VAT_RATE = 0.22;
export const IRAE_RATE = 0.25;
export const DIVIDEND_TAX_RATE = 0.07;

/** Share of billing without VAT used as the IRPF and FONASA base */
export const NOTIONAL_INCOME_SHARE = 0.7;

export const BPS = {
  retirementRate: 0.225,
  frlRate: 0.001,
  personalRetirementRate: 0.15,
};

export const BFC_CATEGORIES = [11, 15, 20, 25, 30, 36, 42, 48, 54, 60] as const;
export const UNIPERSONAL_MIN_BFC = 11;
export const SAS_MIN_BFC = 15;

export const FONASA = {
  lowIncomeLimitBpc: 2.5,
  low: { base: 0.03, spouse: 0.05 },
  high: { base: 0.045, children: 0.06, spouse: 0.065, spouseAndChildren: 0.08 },
  minimumCpeShare: 0.75,
};

/** Monthly FONASA minimum when there is no other coverage */
export const FONASA_MINIMUM = Math.round(FONASA.minimumCpeShare * CPE_VALUE);

/** BPS 2026 Industria y Comercio table, fixed amounts for a SAS administrator */
export const SAS_FONASA_AMOUNTS = {
  base: 4239,
  children: 4908,
  spouse: 5131,
  spouseAndChildren: 5800,
};

export const CAJA_RATE_BY_YEAR = [
  { fromYear: 2028, rate: 0.225 },
  { fromYear: 2027, rate: 0.215 },
  { fromYear: 2026, rate: 0.205 },
];

/** Notional salaries for professionals licensed before 2026 (January 2025 values), categories 1 to 10 */
export const CAJA_NOTIONAL_SALARIES = [34660, 65565, 92916, 116552, 136470, 152872, 165708, 174761, 180255, 182018];
export const DEFAULT_CAJA_CATEGORY = 2;

/** Progressive IRPF scale: upper limit of each bracket in BPC */
export const IRPF_BRACKETS = [
  { limitBpc: 7, rate: 0 },
  { limitBpc: 10, rate: 0.1 },
  { limitBpc: 15, rate: 0.15 },
  { limitBpc: 30, rate: 0.24 },
  { limitBpc: 50, rate: 0.25 },
  { limitBpc: 75, rate: 0.27 },
  { limitBpc: 115, rate: 0.31 },
  { limitBpc: Infinity, rate: 0.36 },
];

export const IRPF_DEDUCTIONS = {
  highIncomeLimitBpc: 15,
  rate: 0.14,
  highIncomeRate: 0.08,
  childBpcPerYear: 20,
  disabledChildBpcPerYear: 40,
};

export const SOLIDARITY_FUND = {
  minIncomeBpc: 8,
  firstYear: 5,
  secondStageYear: 10,
  endYear: 30,
  annualBpc: {
    under4: { first: 0.5, second: 1 },
    fourPlus: { first: 1, second: 2 },
    udelar5plus: { first: 1, second: 2 },
  },
  additionalMinIncomeBpc: 6,
  additionalAnnualBpc: 5 / 6,
};
