/** Figures of the topic pages, computed by the engine with the assumptions of the guide examples */
import {
  BFC_VALUE,
  BPC_VALUE,
  BPS,
  IRPF_BRACKETS,
  IRPF_DEDUCTIONS,
  NOTIONAL_INCOME_SHARE,
  UNIPERSONAL_MIN_BFC,
} from './taxParameters';
import { EXAMPLE_INCOMES, EXAMPLE_INPUT } from './guideData';
import { calculateNet, compareRegimes } from '../utils/taxCalculator';

/** Net of each regime with the total IRAE exemption, by income */
export const exemptNets = EXAMPLE_INCOMES.map((incomeUsd) =>
  compareRegimes({ ...EXAMPLE_INPUT, incomeUsd, iraeExemption: 'full' }).map((result) => result.netUyu),
);

/** IRPF of a Unipersonal, by income */
export const unipersonalIrpf = EXAMPLE_INCOMES.map((incomeUsd) =>
  calculateNet({ ...EXAMPLE_INPUT, regime: 'unipersonal', incomeUsd }),
);

/** IRAE (the same in both SAS without expenses) and each one's dividend tax, by income */
export const sasTaxes = EXAMPLE_INCOMES.map((incomeUsd) => {
  const [, caja, bps] = compareRegimes({ ...EXAMPLE_INPUT, incomeUsd });
  return [caja.irae, caja.dividendTax, bps.dividendTax];
});

export const IRPF_EXAMPLE_INCOME = EXAMPLE_INCOMES[1];

function buildIrpfExample() {
  const result = calculateNet({ ...EXAMPLE_INPUT, regime: 'unipersonal', incomeUsd: IRPF_EXAMPLE_INCOME });
  const base = result.incomeUyu * NOTIONAL_INCOME_SHARE;
  const brackets = IRPF_BRACKETS.map(({ limitBpc, rate }, index) => {
    const fromBpc = index === 0 ? 0 : IRPF_BRACKETS[index - 1].limitBpc;
    const amount = Math.min(base, limitBpc * BPC_VALUE) - fromBpc * BPC_VALUE;
    return { fromBpc, limitBpc, rate, amount };
  }).filter(({ amount }) => amount > 0);
  const scaleTax = Math.round(brackets.reduce((sum, { amount, rate }) => sum + amount * rate, 0));
  const contributions = UNIPERSONAL_MIN_BFC * BFC_VALUE * (BPS.personalRetirementRate + BPS.frlRate);
  const deductionRate =
    result.incomeUyu > IRPF_DEDUCTIONS.highIncomeLimitBpc * BPC_VALUE
      ? IRPF_DEDUCTIONS.highIncomeRate
      : IRPF_DEDUCTIONS.rate;

  return {
    gross: result.incomeUyu,
    base,
    brackets,
    scaleTax,
    contributions,
    fonasa: result.fonasaAmount!,
    deductions: contributions + result.fonasaAmount!,
    deductionRate,
    /** What the deductions take off, so that the lines add up to the engine's IRPF */
    credit: scaleTax - result.irpf,
    irpf: result.irpf,
  };
}

export const irpfExample = buildIrpfExample();
