import TopicPage, { TopicSection } from '../components/content/Topic';
import { DataTable } from '../components/content/Article';
import * as es from '../data/guideData';
import * as en from '../data/guideData.en';
import { IRPF_EXAMPLE_INCOME, irpfExample, sasTaxes, unipersonalIrpf } from '../data/topicFigures';
import {
  BPC_VALUE,
  DIVIDEND_TAX_RATE,
  IRAE_RATE,
  IRPF_BRACKETS,
  IRPF_DEDUCTIONS,
  NOTIONAL_INCOME_SHARE,
  TAX_YEAR,
} from '../data/taxParameters';
import { useLocale } from '../routing/router';
import { formatMoney, formatPercent, formatPesos, formatShare } from '../utils/format';
import type { Locale, Page } from '../seo/routes';

const { EXAMPLE_INCOMES, EXAMPLE_RATE } = es;

interface Content {
  title: string;
  answer: string[];
  bracketsTitle: string;
  bracketsTable: string;
  bracketsNote: string;
  bracketHeaders: string[];
  range: (from: number, to: number) => [bpc: string, pesos: string];
  deductionsTitle: string;
  deductionsNote: string;
  deductions: string[];
  exampleTitle: string;
  exampleTable: string;
  assumptions: string;
  exampleHeaders: string[];
  billing: string;
  base: string;
  bracket: (rate: string, amount: string) => string;
  scale: string;
  deducted: (contributions: string, fonasa: string) => string;
  credit: (rate: string, deductions: string) => string;
  total: string;
  monthlyTitle: string;
  monthlyTable: string;
  monthlyHeaders: string[];
  companyTitle: string;
  companyText: string;
  companyTable: string;
  companyHeaders: string[];
  links: [Page, string][];
}

function content(locale: Locale): Content {
  const percent = (ratio: number) => formatPercent(ratio, locale);
  const pesos = (amount: number) => formatPesos(Math.round(amount), locale);
  const income = formatMoney(IRPF_EXAMPLE_INCOME, 'USD', locale);
  const limit = IRPF_DEDUCTIONS.highIncomeLimitBpc;
  const lowest = percent(IRPF_BRACKETS[0].rate);
  const highest = percent(IRPF_BRACKETS[IRPF_BRACKETS.length - 1].rate);
  const child = pesos((IRPF_DEDUCTIONS.childBpcPerYear * BPC_VALUE) / 12);
  const disabledChild = pesos((IRPF_DEDUCTIONS.disabledChildBpcPerYear * BPC_VALUE) / 12);

  if (locale === 'es') {
    return {
      title: 'IRPF para contractors IT en Uruguay',
      answer: [
        `Lo paga quien factura como Unipersonal: una escala progresiva de ${lowest} a ${highest} sobre el ${percent(NOTIONAL_INCOME_SHARE)} de lo facturado sin IVA. Una parte de las deducciones se resta del impuesto.`,
        `En una SAS esa escala no se aplica: la sociedad paga IRAE, y los dividendos que vienen de renta gravada pagan IRPF del ${percent(DIVIDEND_TAX_RATE)}.`,
      ],
      bracketsTitle: 'Con qué tramos se calcula',
      bracketsTable: 'Tramos del IRPF',
      bracketsNote: `Los montos son por mes y sobre la base, no sobre lo facturado. Cada tasa alcanza solo la parte que cae en su tramo. La BPC de ${TAX_YEAR} vale ${pesos(BPC_VALUE)}.`,
      bracketHeaders: ['Tramo en BPC', 'En pesos', 'Tasa'],
      range: (from, to) =>
        to === Infinity
          ? [`Más de ${from} BPC`, `Más de ${pesos(from * BPC_VALUE)}`]
          : [`${from} a ${to} BPC`, `${pesos(from * BPC_VALUE)} a ${pesos(to * BPC_VALUE)}`],
      deductionsTitle: 'Qué se deduce',
      deductionsNote: `Las deducciones no achican la base: se multiplican por ${percent(IRPF_DEDUCTIONS.rate)}, o por ${percent(IRPF_DEDUCTIONS.highIncomeRate)} si facturás más de ${limit} BPC (${pesos(limit * BPC_VALUE)}) por mes, y ese resultado se resta del impuesto.`,
      deductions: [
        'Tu aporte jubilatorio personal y el FRL, sobre el sueldo ficto.',
        'El FONASA que pagaste.',
        'El Fondo de Solidaridad y su adicional.',
        `Por cada hijo, ${child} por mes; si tiene discapacidad, ${disabledChild}.`,
      ],
      exampleTitle: `Ejemplo: facturás ${income} por mes`,
      exampleTable: 'Ejemplo de IRPF paso a paso',
      assumptions: `Unipersonal, dólar a $${EXAMPLE_RATE}, cliente del exterior, sin familia a cargo, sin Fondo de Solidaridad y categoría mínima de BPS.`,
      exampleHeaders: ['Paso', 'Por mes'],
      billing: 'Lo que facturás',
      base: `Base: ${percent(NOTIONAL_INCOME_SHARE)} de lo facturado`,
      bracket: (rate, amount) => `${rate} sobre ${amount}`,
      scale: 'Impuesto según la escala',
      deducted: (contributions, fonasa) => `Deducciones: jubilación y FRL (${contributions}) más FONASA (${fonasa})`,
      credit: (rate, deductions) => `Se resta el ${rate} de ${deductions}`,
      total: 'IRPF del mes',
      monthlyTitle: 'Cuánto IRPF se paga por mes',
      monthlyTable: 'IRPF por mes según lo facturado',
      monthlyHeaders: ['Facturación', 'IRPF', 'Parte de lo facturado'],
      companyTitle: 'Qué se paga en una SAS',
      companyText: `La sociedad paga IRAE (${percent(IRAE_RATE)}) sobre los ingresos menos los gastos mensuales deducibles, y los dividendos de esa renta gravada pagan IRPF (${percent(DIVIDEND_TAX_RATE)}). Con exoneración total de IRAE no hay ninguno de los dos. ${es.IRAE_EXEMPTION_CONDITION} Los aportes se pagan igual y no están en esta tabla.`,
      companyTable: 'Impuestos de una SAS por mes',
      companyHeaders: ['Facturación', 'IRAE', 'Dividendos, SAS con Caja', 'Dividendos, SAS sin Caja'],
      links: [
        ['home', 'Calculá tu caso en el simulador'],
        ['guide', 'Leé la guía para contractors IT'],
        ['structures', 'Unipersonal o SAS: la comparación'],
      ],
    };
  }

  return {
    title: 'IRPF for IT contractors in Uruguay',
    answer: [
      `IRPF (personal income tax) on your billing is paid by a Unipersonal (sole proprietorship): a progressive scale from ${lowest} to ${highest} on ${percent(NOTIONAL_INCOME_SHARE)} of what you invoice without VAT. A share of the deductions is subtracted from the tax.`,
      `In an SAS (simplified company) that scale does not apply: the company pays IRAE, the corporate income tax, and dividends from taxed income pay IRPF of ${percent(DIVIDEND_TAX_RATE)}.`,
    ],
    bracketsTitle: 'Which brackets apply',
    bracketsTable: 'IRPF brackets',
    bracketsNote: `Amounts are monthly and refer to the base, not to your billing. Each rate applies only to the part that falls in its bracket. The ${TAX_YEAR} BPC, the tax reference unit, is worth ${pesos(BPC_VALUE)}.`,
    bracketHeaders: ['Bracket in BPC', 'In pesos', 'Rate'],
    range: (from, to) =>
      to === Infinity
        ? [`Over ${from} BPC`, `Over ${pesos(from * BPC_VALUE)}`]
        : [`${from} to ${to} BPC`, `${pesos(from * BPC_VALUE)} to ${pesos(to * BPC_VALUE)}`],
    deductionsTitle: 'What you can deduct',
    deductionsNote: `Deductions do not shrink the base: they are multiplied by ${percent(IRPF_DEDUCTIONS.rate)}, or by ${percent(IRPF_DEDUCTIONS.highIncomeRate)} if you invoice more than ${limit} BPC (${pesos(limit * BPC_VALUE)}) a month, and the result is subtracted from the tax.`,
    deductions: [
      'Your personal retirement contribution and FRL, on the notional salary.',
      'The FONASA (health) you paid.',
      'Fondo de Solidaridad and its additional amount.',
      `For each child, ${child} a month; with a disability, ${disabledChild}.`,
    ],
    exampleTitle: `Example: you invoice ${income} a month`,
    exampleTable: 'IRPF example step by step',
    assumptions: `Unipersonal, the dollar at $${EXAMPLE_RATE}, a client abroad, no dependents, no Fondo de Solidaridad and the minimum BPS category.`,
    exampleHeaders: ['Step', 'A month'],
    billing: 'What you invoice',
    base: `Base: ${percent(NOTIONAL_INCOME_SHARE)} of your billing`,
    bracket: (rate, amount) => `${rate} on ${amount}`,
    scale: 'Tax according to the scale',
    deducted: (contributions, fonasa) => `Deductions: retirement and FRL (${contributions}) plus FONASA (${fonasa})`,
    credit: (rate, deductions) => `Subtract ${rate} of ${deductions}`,
    total: 'IRPF for the month',
    monthlyTitle: 'How much IRPF you pay a month',
    monthlyTable: 'Monthly IRPF by billing',
    monthlyHeaders: ['Billing', 'IRPF', 'Share of billing'],
    companyTitle: 'What an SAS pays instead',
    companyText: `The company pays IRAE (${percent(IRAE_RATE)}) on income minus deductible monthly expenses, and dividends from that taxed income pay IRPF (${percent(DIVIDEND_TAX_RATE)}). With a total IRAE exemption there is neither. ${en.IRAE_EXEMPTION_CONDITION} Contributions are still paid and are not in this table.`,
    companyTable: 'Monthly taxes of an SAS',
    companyHeaders: ['Billing', 'IRAE', 'Dividends, SAS with Caja', 'Dividends, SAS without Caja'],
    links: [
      ['home', 'Work out your case in the simulator'],
      ['guide', 'Read the guide for IT contractors'],
      ['structures', 'Unipersonal vs SAS: the comparison'],
    ],
  };
}

export default function IrpfPage() {
  const locale = useLocale();
  const text = content(locale);
  const data = locale === 'es' ? es : en;
  const pesos = (amount: number) => formatPesos(Math.round(amount), locale);
  const billed = (i: number) => formatMoney(EXAMPLE_INCOMES[i], 'USD', locale);
  const sources = data.guideSections.filter(({ id }) => ['irpf', 'irae'].includes(id)).flatMap(({ source }) => source!);
  const { gross, base, brackets, scaleTax, contributions, fonasa, deductions, deductionRate, credit, irpf } =
    irpfExample;

  return (
    <TopicPage
      title={text.title}
      answer={text.answer.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      sources={sources}
      links={text.links}
    >
      <TopicSection title={text.bracketsTitle}>
        <DataTable
          label={text.bracketsTable}
          headers={text.bracketHeaders}
          rows={IRPF_BRACKETS.map(({ limitBpc, rate }, i) => [
            ...text.range(i === 0 ? 0 : IRPF_BRACKETS[i - 1].limitBpc, limitBpc),
            formatPercent(rate, locale),
          ])}
        />
        <p className="text-sm">{text.bracketsNote}</p>
      </TopicSection>

      <TopicSection title={text.deductionsTitle}>
        <p>{text.deductionsNote}</p>
        <ul className="list-disc space-y-1 pl-5">
          {text.deductions.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </TopicSection>

      <TopicSection title={text.exampleTitle}>
        <p className="text-sm">{text.assumptions}</p>
        <DataTable
          label={text.exampleTable}
          headers={text.exampleHeaders}
          rows={[
            [text.billing, pesos(gross)],
            [text.base, pesos(base)],
            ...brackets.map(({ rate, amount }) => [
              text.bracket(formatPercent(rate, locale), pesos(amount)),
              pesos(amount * rate),
            ]),
            [text.scale, pesos(scaleTax)],
            [text.deducted(pesos(contributions), pesos(fonasa)), pesos(deductions)],
            [text.credit(formatPercent(deductionRate, locale), pesos(deductions)), pesos(credit)],
            [text.total, pesos(irpf)],
          ]}
        />
      </TopicSection>

      <TopicSection title={text.monthlyTitle}>
        <p className="text-sm">{text.assumptions}</p>
        <DataTable
          label={text.monthlyTable}
          headers={text.monthlyHeaders}
          rows={unipersonalIrpf.map((result, i) => [
            billed(i),
            pesos(result.irpf),
            formatShare((result.irpf / result.incomeUyu) * 100, locale),
          ])}
        />
      </TopicSection>

      <TopicSection title={text.companyTitle}>
        <p>{text.companyText}</p>
        <DataTable
          label={text.companyTable}
          headers={text.companyHeaders}
          rows={sasTaxes.map((taxes, i) => [billed(i), ...taxes.map(pesos)])}
        />
      </TopicSection>
    </TopicPage>
  );
}
