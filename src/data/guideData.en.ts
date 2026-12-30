/**
 * English version of ./guideData, with the same shape and the same computed figures.
 */
import {
  BFC_CATEGORIES,
  BPC_VALUE,
  BPS,
  CAJA_RATE_BY_YEAR,
  DEFAULT_CAJA_CATEGORY,
  DIVIDEND_TAX_RATE,
  FONASA,
  FONASA_MINIMUM,
  IRAE_RATE,
  IRPF_BRACKETS,
  IRPF_DEDUCTIONS,
  NOTIONAL_INCOME_SHARE,
  SAS_FONASA_AMOUNTS,
  SAS_MIN_BFC,
  SOLIDARITY_FUND,
  TAX_YEAR,
  UNIPERSONAL_MIN_BFC,
  VAT_RATE,
} from './taxParameters';
import {
  EXAMPLE_INCOMES,
  EXAMPLE_RATE,
  exampleFigures,
  type ComparisonTableRow,
  type GuideSection,
  type ImportantConsideration,
  type IncomeExample,
  type SourceLink,
  type StructureData,
  type TaxRegime,
} from './guideData';
import { formatMoney, formatPercent, formatPesos } from '../utils/format';

const percent = (ratio: number) => formatPercent(ratio, 'en');
const pesos = (amount: number) => formatPesos(amount, 'en');

const RETIREMENT_RATE = BPS.retirementRate + BPS.frlRate;
const unipersonalRetirement = pesos(exampleFigures.unipersonalRetirement);
const sasRetirement = pesos(exampleFigures.sasRetirement);
const caja = pesos(exampleFigures.caja);

const notionalShare = percent(NOTIONAL_INCOME_SHARE);
const retirementText = `${percent(BPS.retirementRate)} + ${percent(BPS.frlRate)} FRL`;
const inPesos = (bpc: number) => pesos(Math.round(bpc * BPC_VALUE));
const cajaRates = [...CAJA_RATE_BY_YEAR]
  .reverse()
  .map(({ fromYear, rate }) => `${percent(rate)} in ${fromYear}`)
  .join(', ');
const childDeductionText = (bpcPerYear: number) =>
  `${bpcPerYear} BPC a year (${pesos((bpcPerYear * BPC_VALUE) / 12)} a month)`;
const bracketLines = IRPF_BRACKETS.map(({ limitBpc, rate }, index) => {
  const from = index === 0 ? 0 : IRPF_BRACKETS[index - 1].limitBpc;
  const range = limitBpc === Infinity ? `Over ${from} BPC` : `${from} to ${limitBpc} BPC`;
  return `${range}: ${percent(rate)}`;
});
const fonasaLines = [
  `Base up to ${FONASA.lowIncomeLimitBpc} BPC: ${percent(FONASA.low.base)}, or ${percent(FONASA.low.spouse)} with a spouse`,
  `Higher base: ${percent(FONASA.high.base)}; with children ${percent(FONASA.high.children)}; with a spouse ${percent(FONASA.high.spouse)}; with a spouse and children ${percent(FONASA.high.spouseAndChildren)}`,
  'The surcharge for children is a single one: it does not depend on how many they are or on whether they have a disability',
  `Minimum of ${pesos(FONASA_MINIMUM)} a month, unless you have FONASA coverage through another activity`,
];
const sasFonasaText = `${pesos(SAS_FONASA_AMOUNTS.base)} with no spouse or children, ${pesos(SAS_FONASA_AMOUNTS.children)} with children, ${pesos(SAS_FONASA_AMOUNTS.spouse)} with a spouse and ${pesos(SAS_FONASA_AMOUNTS.spouseAndChildren)} with a spouse and children`;

export const IRAE_EXEMPTION_CONDITION =
  'Only for software development services, with more than 50% of direct costs in Uruguay and a sworn statement.';

const dividendsText = `IRPF of ${percent(DIVIDEND_TAX_RATE)} on dividends that come from taxed income`;
const iraeText = `IRAE (corporate income tax) of ${percent(IRAE_RATE)} on income minus deductible monthly expenses; with a total exemption there is no IRAE and no dividend tax`;
const sasCons = [
  'More paperwork than a Unipersonal: the company has formal obligations of its own',
  'The notary is a one-off payment to plan for apart from the monthly net',
];

const unipersonalData: StructureData = {
  regime: 'unipersonal',
  name: 'Unipersonal',
  description:
    'Unipersonal (sole proprietorship): independent work in your own name, without separating your personal assets from those of the business.',
  dimensions: {
    tributacion: `VAT 0% on exports and ${percent(VAT_RATE)} for local clients. Progressive IRPF (personal income tax) on ${notionalShare} of what you invoice, with deductions. BPS and FONASA contributions.`,
    costos: `BPS ${retirementText} on the chosen category (from ${unipersonalRetirement} a month). FONASA on ${notionalShare} of what you invoice (from ${pesos(FONASA_MINIMUM)}). Accountant and invoicing if you hire them.`,
    salud:
      'FONASA coverage. The rate depends on what you invoice, on whether you have a dependent spouse and on whether you have children.',
    jubilacion: `BPS, on a notional category of ${UNIPERSONAL_MIN_BFC} to ${BFC_CATEGORIES[BFC_CATEGORIES.length - 1]} BFC that does not depend on what you invoice.`,
    riesgo: 'Unlimited liability: your personal assets answer for the debts of the business.',
    escalabilidad: 'Limited: you cannot bring in partners.',
    optimizacionFiscal:
      'IRPF is progressive, so the burden grows with income. Contributions, FONASA, Fondo de Solidaridad and children are deducted.',
  },
  pros: ['Simple administration', 'No company costs', 'Pension contributions that do not grow with what you invoice'],
  cons: [
    'Unlimited liability: your personal assets are at risk',
    'No partners',
    'Progressive IRPF: the more you earn, the higher the marginal rate',
  ],
};

const sasCajaData: StructureData = {
  regime: 'sas-con-caja',
  name: 'SAS + Caja Profesional',
  description:
    'SAS (simplified company) in which the professional contributes to Caja Profesional (the professionals’ pension fund).',
  dimensions: {
    tributacion: `VAT 0% on exports and ${percent(VAT_RATE)} local. ${iraeText}. ${dividendsText}.`,
    costos: `Caja Profesional on the notional salary of your category (category ${DEFAULT_CAJA_CATEGORY} in ${TAX_YEAR}: ${caja} a month). Accountant, invoicing and notary (one-off payment).`,
    salud: 'The simulator does not calculate FONASA in this regime and does not include the cost of medical coverage.',
    jubilacion: `Caja Profesional. Rate: ${cajaRates}. It does not depend on what you invoice.`,
    riesgo: 'Limited liability: it separates your personal assets from those of the company.',
    escalabilidad: 'You can have partners.',
    optimizacionFiscal: `IRAE ${percent(IRAE_RATE)} plus dividends instead of progressive IRPF. Compare with your own numbers.`,
  },
  pros: ['Limited liability', 'You can have partners', 'The Caja does not grow with what you invoice'],
  cons: [...sasCons, 'Medical coverage is not included in the calculation'],
};

const sasBpsData: StructureData = {
  regime: 'sas-sin-caja',
  name: 'SAS + BPS (without Caja)',
  description: 'SAS (simplified company) in which the administrator contributes to BPS.',
  dimensions: {
    tributacion: `VAT 0% on exports and ${percent(VAT_RATE)} local. ${iraeText}. ${dividendsText}.`,
    costos: `The administrator’s BPS: ${retirementText} on at least ${SAS_MIN_BFC} BFC (${sasRetirement} a month), plus a fixed FONASA by family. Accountant, invoicing and notary (one-off payment).`,
    salud: `Fixed-amount FONASA (estimated by analogy): ${sasFonasaText}.`,
    jubilacion: `BPS, on a notional category of at least ${SAS_MIN_BFC} BFC.`,
    riesgo: 'Limited liability: it separates your personal assets from those of the company.',
    escalabilidad: 'You can have partners.',
    optimizacionFiscal: `IRAE ${percent(IRAE_RATE)} plus dividends instead of progressive IRPF. Compare with your own numbers.`,
  },
  pros: ['Limited liability', 'You can have partners', 'Contributions that do not grow with what you invoice'],
  cons: sasCons,
};

export const structureDataList: StructureData[] = [unipersonalData, sasCajaData, sasBpsData];

export const comparisonColumns: { key: TaxRegime; label: string }[] = [
  { key: 'unipersonal', label: 'Unipersonal' },
  { key: 'sas-con-caja', label: 'SAS + Caja' },
  { key: 'sas-sin-caja', label: 'SAS + BPS' },
];

export const comparisonTableRows: ComparisonTableRow[] = [
  { id: 'responsabilidad-limitada', label: 'Limited liability', values: ['No', 'Yes', 'Yes'] },
  { id: 'jubilacion', label: 'Retirement', values: ['BPS', 'Caja Profesional', 'BPS'] },
  { id: 'fonasa', label: 'FONASA', values: ['By what you invoice', 'Not calculated', 'Fixed amount'] },
  { id: 'renta', label: 'Income tax', values: ['IRPF', 'IRAE + dividends', 'IRAE + dividends'] },
  { id: 'fondo', label: 'Fondo de Solidaridad', values: ['Calculated', 'Not calculated', 'Not calculated'] },
  { id: 'complejidad', label: 'Complexity', values: ['Low', 'Medium / High', 'Medium / High'] },
];

export const incomeExamplesNote = `Monthly net with the dollar at $${EXAMPLE_RATE}, a client abroad, no dependents, no expenses, default categories and no IRAE exemption (${TAX_YEAR}). The SAS and Caja figures are estimates to confirm with an accountant.`;

export const incomeRules: IncomeExample[] = EXAMPLE_INCOMES.map((incomeUsd, i) => ({
  incomeRange: `${formatMoney(incomeUsd, 'USD', 'en')} a month`,
  nets: exampleFigures.nets[i].map(pesos),
}));

export const importantConsiderations: ImportantConsideration[] = [
  {
    id: 'software-exonerado',
    title: '"Exempt software" does NOT mean "no taxes"',
    content: `The total IRAE exemption is not automatic. ${IRAE_EXEMPTION_CONDITION} Contributions are still paid. Confirm your case with an accountant.`,
  },
  {
    id: 'caja-profesional',
    title: 'Caja Profesional: a rising rate and open questions',
    content: `The rate rises in steps (${cajaRates}). We found no official answer on whether a software engineer or an IT graduate must contribute to the Caja: ask an accountant.`,
  },
  {
    id: 'aproximaciones',
    title: 'Which figures are approximate',
    content:
      'The minimum BPS category: BPS takes the higher of the category and “the remuneration received”. The FONASA of an SAS administrator is applied by analogy with the Industry and Commerce table. Caja Profesional is calculated with the notional salaries of January 2025. Confirm them with an accountant.',
  },
  {
    id: 'no-incluido',
    title: 'What the simulator does not include',
    content:
      'It does not calculate notional IRAE, minimum IRAE or wealth tax. In an SAS, contributions are not subtracted from the IRAE base: this is a conservative, unconfirmed criterion.',
  },
];

export const guideIntroContent =
  'An IT contractor is an independent professional who provides technology services to companies, often abroad.\n\n' +
  'Unlike an employee, a contractor:\n' +
  '• Has no employment relationship\n' +
  '• Invoices the services provided\n' +
  '• Is responsible for their own contributions\n\n' +
  'In Uruguay a contractor can work as:\n' +
  '• Unipersonal (sole proprietorship)\n' +
  '• SAS (simplified company)\n\n' +
  'Exported services pay VAT at a 0% rate.';

export const guideIntroSource: SourceLink[] = [
  { label: 'BPS - Retirement contribution', url: 'https://www.bps.gub.uy/10305/aporte-jubilatorio.html' },
];

const bullets = (lines: string[]) => lines.map((line) => `• ${line}`).join('\n');

const fonasaSource: SourceLink = {
  label: 'BPS - Special social security contributions',
  url: 'https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf',
};
const irpfSource: SourceLink = {
  label: 'DGI - Bimonthly IRPF simulator for independent workers 2026',
  url: 'https://www.gub.uy/direccion-general-impositiva/politicas-y-gestion/simulador-irpf-bimestral-dependiente-2026-0',
};

export const guideSections: GuideSection[] = [
  {
    id: 'bps',
    title: 'BPS (Social Security Bank)',
    category: 'impuestos',
    content:
      `Pension contributions: ${retirementText} (${percent(RETIREMENT_RATE)} in total) on a notional category measured in BFC, not on what you invoice.\n\n` +
      bullets([
        `Unipersonal: from ${UNIPERSONAL_MIN_BFC} BFC, ${unipersonalRetirement} a month`,
        `SAS without Caja: from ${SAS_MIN_BFC} BFC, ${sasRetirement} a month`,
        `SAS with Caja: a contribution to Caja Profesional instead of BPS; category ${DEFAULT_CAJA_CATEGORY} in ${TAX_YEAR}: ${caja}`,
        `Categories: ${BFC_CATEGORIES.join(', ')} BFC`,
      ]) +
      '\n\nConfirm the minimum category with an accountant: BPS takes the higher of the category and “the remuneration received”.',
    source: [{ label: 'BPS - Industry and Commerce', url: 'https://www.bps.gub.uy/6665/industria-y-comercio.html' }],
  },
  {
    id: 'fonasa',
    title: 'FONASA (National Health Fund)',
    category: 'impuestos',
    content:
      `Unipersonal: the base is ${notionalShare} of what you invoice without VAT.\n\n` +
      bullets(fonasaLines) +
      `\n\nSAS without Caja: a fixed amount for the administrator, ${sasFonasaText}. It is applied by analogy and is an estimate.\n\n` +
      `Example: a Unipersonal invoicing ${formatMoney(5000, 'USD', 'en')} at $${EXAMPLE_RATE}, with a spouse and 2 children: FONASA ${pesos(exampleFigures.family.fonasaAmount!)}, IRPF ${pesos(exampleFigures.family.irpf)}, net ${pesos(exampleFigures.family.netUyu)}.`,
    source: [fonasaSource],
  },
  {
    id: 'irpf',
    title: `IRPF — ${IRPF_BRACKETS.length} Progressive Brackets`,
    category: 'impuestos',
    content:
      `Unipersonal only. The scale applies by bracket to ${notionalShare} of what you invoice without VAT:\n\n` +
      bullets(bracketLines) +
      `\n\nThen the deductions are subtracted, multiplied by ${percent(IRPF_DEDUCTIONS.rate)}, or by ${percent(IRPF_DEDUCTIONS.highIncomeRate)} if the monthly gross is over ${IRPF_DEDUCTIONS.highIncomeLimitBpc} BPC (${inPesos(IRPF_DEDUCTIONS.highIncomeLimitBpc)}).\n\n` +
      'Deductions:\n' +
      bullets([
        `Personal retirement (${percent(BPS.personalRetirementRate)}) and FRL (${percent(BPS.frlRate)}) on the notional salary`,
        'FONASA paid',
        'Fondo de Solidaridad and its additional amount',
        `Per child: ${childDeductionText(IRPF_DEDUCTIONS.childBpcPerYear)}`,
        `Per child with a disability: ${childDeductionText(IRPF_DEDUCTIONS.disabledChildBpcPerYear)}`,
      ]),
    source: [irpfSource],
  },
  {
    id: 'irae',
    title: 'IRAE and dividends (SAS)',
    category: 'impuestos',
    content: `${iraeText}. You also pay ${dividendsText}.\n\nTotal exemption: ${IRAE_EXEMPTION_CONDITION}`,
    source: [
      {
        label: 'IMPO - DGI Consolidated Text, Title 4 (IRAE)',
        url: 'https://www.impo.com.uy/bases/todgi-2023/4-2024',
      },
      {
        label: 'IMPO - DGI Consolidated Text, Title 7 (IRPF)',
        url: 'https://www.impo.com.uy/bases/todgi-2023/7-2024',
      },
    ],
  },
  {
    id: 'iva',
    title: 'VAT (Value Added Tax)',
    category: 'impuestos',
    content: bullets([
      'Exported services: 0%',
      `Local clients: ${percent(VAT_RATE)}, added on the invoice`,
      'VAT is not taken from your net, in any regime',
    ]),
    source: [
      {
        label: 'IMPO - DGI Consolidated Text, Title 10 (VAT)',
        url: 'https://www.impo.com.uy/bases/todgi-2023/10-2024',
      },
      { label: 'IMPO - Decree 220/998, article 34', url: 'https://www.impo.com.uy/bases/decretos/220-1998/34' },
    ],
  },
  {
    id: 'family',
    title: 'Family Situation',
    category: 'impuestos',
    content:
      'It affects FONASA (Unipersonal and SAS without Caja) and the IRPF deductions (Unipersonal).\n\n' +
      bullets([
        `Unipersonal FONASA: with a base over ${FONASA.lowIncomeLimitBpc} BPC, children add a single surcharge`,
        `IRPF per child: ${childDeductionText(IRPF_DEDUCTIONS.childBpcPerYear)}`,
        `IRPF per child with a disability: ${childDeductionText(IRPF_DEDUCTIONS.disabledChildBpcPerYear)}`,
      ]) +
      '\n\nIn the simulator: in the main sentence choose how many dependent children you have and "with a dependent spouse" or "with no dependent spouse". Children with a disability and FONASA coverage through another job are in "More details".',
    source: [fonasaSource, irpfSource],
  },
  {
    id: 'fondo-solidaridad',
    title: 'Fondo de Solidaridad',
    category: 'impuestos',
    content:
      `A contribution paid by university graduates. It is paid from year ${SOLIDARITY_FUND.firstYear} after graduating and until completing ${SOLIDARITY_FUND.endYear - SOLIDARITY_FUND.firstYear} years of payments, if the monthly gross is over ${SOLIDARITY_FUND.minIncomeBpc} BPC (${inPesos(SOLIDARITY_FUND.minIncomeBpc)}). Income only decides whether it is paid, not how much.\n\n` +
      `Amount a year, from year ${SOLIDARITY_FUND.firstYear} to ${SOLIDARITY_FUND.secondStageYear - 1} and from year ${SOLIDARITY_FUND.secondStageYear}:\n` +
      bullets([
        `Degrees of less than 4 years: ${SOLIDARITY_FUND.annualBpc.under4.first} and ${SOLIDARITY_FUND.annualBpc.under4.second} BPC`,
        `Degrees of 4 years or more: ${SOLIDARITY_FUND.annualBpc.fourPlus.first} and ${SOLIDARITY_FUND.annualBpc.fourPlus.second} BPC`,
        `Additional 5/6 BPC a year: only UdelaR degrees of 5 years or more, with a gross over ${SOLIDARITY_FUND.additionalMinIncomeBpc} BPC`,
      ]) +
      '\n\nThe monthly amount is the yearly one divided by 12. The simulator calculates it only for a Unipersonal.',
    source: [{ label: 'IMPO - Law 16,524, article 3', url: 'https://www.impo.com.uy/bases/leyes/16524-1994/3' }],
  },
  {
    id: 'bpc',
    title: 'BPC (Base for Benefits and Contributions)',
    category: 'impuestos',
    content:
      `${TAX_YEAR} value: ${pesos(BPC_VALUE)}. Several amounts in the system are defined in BPC:\n\n` +
      bullets([
        'The IRPF brackets and the threshold of the deduction rate',
        'The change of FONASA rate',
        'Fondo de Solidaridad',
        'The deductions for children',
      ]) +
      '\n\nIn "More details" you can try another BPC value. If you leave it empty, the default is used. BPS contributions are measured in BFC and do not change with this field.',
    source: [{ label: 'BPS - Current values', url: 'https://www.bps.gub.uy/bps/valores.jsp?contentid=5478' }],
  },
  {
    id: 'simulacion',
    title: 'Income Simulation',
    category: 'simulacion',
    content:
      'Fill in the sentence and, if needed, "More details":\n' +
      bullets([
        'Monthly income without VAT (USD or UYU) and exchange rate',
        'Client type and regime',
        'BPS or Caja category and FONASA coverage through another activity',
        'Family situation, graduation year and degree length',
        'Expenses: accountant, invoicing and notary (one-off payment, SAS only)',
        'IRAE exemption (SAS): none or total',
      ]) +
      '\n\nYou will see the net in USD and UYU, each tax and contribution on its own and what share you keep. It updates as you type.',
  },
  {
    id: 'reverse',
    title: 'Reverse Simulation',
    category: 'simulacion',
    content:
      'How much do you need to invoice to take home a given net?\n\n' +
      'Choose "I want to take home" at the start of the sentence and enter the net you want (USD or UYU). The simulator finds the lowest gross that reaches that net with the same rules.',
  },
  {
    id: 'compare',
    title: 'Try other paths',
    category: 'simulacion',
    content:
      'Below the receipt you see how the result changes with another regime, 20% more, one more child or an accountant. Tap an option to apply it. Each regime includes:\n' +
      bullets([
        'Unipersonal: BPS, FONASA, IRPF and Fondo de Solidaridad',
        'SAS with Caja: Caja Profesional, IRAE and dividends',
        'SAS without Caja: the administrator’s BPS and FONASA, IRAE and dividends',
      ]),
  },
];
