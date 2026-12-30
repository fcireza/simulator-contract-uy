import TopicPage, { TopicSection } from '../components/content/Topic';
import { DataTable } from '../components/content/Article';
import * as es from '../data/guideData';
import * as en from '../data/guideData.en';
import { exemptNets } from '../data/topicFigures';
import {
  DEFAULT_CAJA_CATEGORY,
  DIVIDEND_TAX_RATE,
  FONASA_MINIMUM,
  IRAE_RATE,
  NOTIONAL_INCOME_SHARE,
  SAS_FONASA_AMOUNTS,
  SAS_MIN_BFC,
  TAX_YEAR,
  UNIPERSONAL_MIN_BFC,
  VAT_RATE,
} from '../data/taxParameters';
import { useLocale } from '../routing/router';
import { formatMoney, formatNumber, formatPercent, formatPesos } from '../utils/format';
import type { Locale, Page } from '../seo/routes';

const { exampleFigures, EXAMPLE_INCOMES, EXAMPLE_RATE } = es;
const CAJA_DECREE = 'https://www.impo.com.uy/bases/decretos/244-2025/1';

interface Content {
  title: string;
  answer: string[];
  differences: string;
  dimension: string;
  table: string;
  nets: string;
  assumptions: string;
  billed: string;
  without: string;
  withoutTable: string;
  exempt: string;
  exemptTable: string;
  condition: string;
  pays: string;
  regimes: [name: string, items: string[]][];
  vat: string;
  ask: string;
  questions: string[];
  decree: string;
  links: [Page, string][];
}

function content(locale: Locale): Content {
  const percent = (ratio: number) => formatPercent(ratio, locale);
  const pesos = (amount: number) => formatPesos(amount, locale);
  const incomes = EXAMPLE_INCOMES.map((value) => formatMoney(value, 'USD', locale));
  // Only the first amount of the list carries the currency
  const list = [incomes[0], ...EXAMPLE_INCOMES.slice(1).map((value) => formatNumber(value, locale))];
  const unipersonalBps = pesos(exampleFigures.unipersonalRetirement);
  const sasBps = pesos(exampleFigures.sasRetirement);
  const caja = pesos(exampleFigures.caja);
  const [own, sasCaja] = exemptNets[0];
  const smallest = pesos(sasCaja - own);

  if (locale === 'es') {
    return {
      title: 'Unipersonal o SAS para contractors IT en Uruguay',
      answer: [
        `Sin exoneración de IRAE, la Unipersonal deja más neto que cualquiera de las dos SAS a ${list[0]}, ${list[1]} y ${list[2]} por mes.`,
        'Con exoneración total de IRAE, las dos SAS dejan más que la Unipersonal en los tres ingresos.',
        'El neto no es lo único: la SAS limita tu responsabilidad y permite socios; la Unipersonal es más simple de administrar.',
      ],
      differences: 'En qué se diferencian',
      dimension: 'Dimensión',
      table: 'Diferencias entre Unipersonal y SAS',
      nets: 'Cuánto te queda según lo que facturás',
      assumptions: `Neto por mes con dólar a $${EXAMPLE_RATE}, cliente del exterior, sin familia a cargo, sin gastos de contador ni escribana, categorías por defecto y valores de ${TAX_YEAR}. Las cifras de SAS y Caja son estimaciones.`,
      billed: 'Facturación',
      without: 'Sin exoneración de IRAE',
      withoutTable: 'Neto sin exoneración de IRAE',
      exempt: 'Con exoneración total de IRAE',
      exemptTable: 'Neto con exoneración total de IRAE',
      condition: `La exoneración no es automática. ${es.IRAE_EXEMPTION_CONDITION} A ${incomes[0]} la ventaja de la SAS con Caja es de apenas ${smallest}, y esa cifra no incluye cobertura médica.`,
      pays: 'Qué paga cada una',
      regimes: [
        [
          'Unipersonal',
          [
            `IRPF progresivo sobre el ${percent(NOTIONAL_INCOME_SHARE)} de lo facturado sin IVA. Una parte de las deducciones se resta del impuesto.`,
            `Jubilación y FRL a BPS desde ${UNIPERSONAL_MIN_BFC} BFC: ${unipersonalBps} por mes.`,
            `FONASA según lo facturado y tu familia, con un mínimo de ${pesos(FONASA_MINIMUM)} si no tenés otra cobertura.`,
            'Fondo de Solidaridad, si tenés un título universitario y te corresponde.',
          ],
        ],
        [
          'SAS con Caja',
          [
            `IRAE del ${percent(IRAE_RATE)} sobre los ingresos menos los gastos mensuales deducibles.`,
            `IRPF del ${percent(DIVIDEND_TAX_RATE)} sobre los dividendos que vienen de renta gravada.`,
            `Caja Profesional sobre un sueldo ficto: en la categoría ${DEFAULT_CAJA_CATEGORY}, ${caja} por mes.`,
            'El cálculo no incluye FONASA ni otra cobertura médica.',
          ],
        ],
        [
          'SAS sin Caja',
          [
            `El mismo IRAE (${percent(IRAE_RATE)}) e impuesto a los dividendos (${percent(DIVIDEND_TAX_RATE)}).`,
            `El administrador aporta a BPS desde ${SAS_MIN_BFC} BFC: ${sasBps} por mes.`,
            `FONASA de monto fijo, desde ${pesos(SAS_FONASA_AMOUNTS.base)} según tu familia. Es una estimación por analogía.`,
          ],
        ],
      ],
      vat: `En las tres, el IVA es 0% si exportás servicios y ${percent(VAT_RATE)} con clientes locales: se suma en la factura y no sale de tu neto.`,
      ask: 'Qué confirmar con tu contador',
      questions: [
        'Si podés aportar a BPS por la categoría mínima: BPS toma el mayor valor entre la categoría y «la remuneración percibida».',
        'Si por tu título tenés que aportar a la Caja Profesional: no encontramos una respuesta oficial para ingenieros en software o egresados de IT.',
        'Si tu actividad cumple las condiciones de la exoneración de IRAE.',
        'Qué FONASA paga el administrador de tu SAS y si los aportes se deducen del IRAE. El simulador no los resta, un criterio conservador sin confirmar.',
        'Cuáles son los sueldos fictos vigentes de la Caja: acá se usan los de enero de 2025.',
      ],
      decree: 'IMPO - Decreto 244/025 (tasas de la Caja Profesional)',
      links: [
        ['home', 'Calculá tu caso en el simulador'],
        ['guide', 'Leé la guía para contractors IT'],
        ['irpf', 'Cómo se calcula el IRPF para contractors'],
      ],
    };
  }

  return {
    title: 'Unipersonal vs SAS for IT contractors in Uruguay',
    answer: [
      `Without IRAE exemption, the Unipersonal leaves you more than either SAS at ${list[0]}, ${list[1]} and ${list[2]} a month.`,
      'With total IRAE exemption, both kinds of SAS leave you more than the Unipersonal at all three incomes.',
      'The net is not everything: an SAS (simplified company) limits your liability and can have partners; a Unipersonal (sole proprietorship) is simpler to run.',
    ],
    differences: 'How they differ',
    dimension: 'Dimension',
    table: 'Differences between Unipersonal and SAS',
    nets: 'What you keep by what you invoice',
    assumptions: `Monthly net with the dollar at $${EXAMPLE_RATE}, a client abroad, no dependents, no accountant or notary costs, default categories and ${TAX_YEAR} values. IRAE is the corporate income tax. The SAS and Caja figures are estimates.`,
    billed: 'Billing',
    without: 'Without IRAE exemption',
    withoutTable: 'Net without IRAE exemption',
    exempt: 'With total IRAE exemption',
    exemptTable: 'Net with total IRAE exemption',
    condition: `The exemption is not automatic. ${en.IRAE_EXEMPTION_CONDITION} At ${incomes[0]} the SAS with Caja is ahead by only ${smallest}, and that figure includes no medical coverage.`,
    pays: 'What each one pays',
    regimes: [
      [
        'Unipersonal',
        [
          `IRPF, the progressive personal income tax, on ${percent(NOTIONAL_INCOME_SHARE)} of what you invoice without VAT. A share of the deductions is subtracted from the tax.`,
          `Retirement and FRL contributions to BPS from ${UNIPERSONAL_MIN_BFC} BFC: ${unipersonalBps} a month.`,
          `FONASA (health) by what you invoice and your family, with a minimum of ${pesos(FONASA_MINIMUM)} if you have no other coverage.`,
          'Fondo de Solidaridad, if you have a university degree and it applies to you.',
        ],
      ],
      [
        'SAS with Caja',
        [
          `IRAE of ${percent(IRAE_RATE)} on income minus deductible monthly expenses.`,
          `IRPF of ${percent(DIVIDEND_TAX_RATE)} on dividends that come from taxed income.`,
          `Caja Profesional, the professionals’ pension fund, on a notional salary: ${caja} a month in category ${DEFAULT_CAJA_CATEGORY}.`,
          'The calculation includes no FONASA or other medical coverage.',
        ],
      ],
      [
        'SAS without Caja',
        [
          `The same IRAE (${percent(IRAE_RATE)}) and dividend tax (${percent(DIVIDEND_TAX_RATE)}).`,
          `The administrator contributes to BPS from ${SAS_MIN_BFC} BFC: ${sasBps} a month.`,
          `A fixed-amount FONASA, from ${pesos(SAS_FONASA_AMOUNTS.base)} depending on your family. It is estimated by analogy.`,
        ],
      ],
    ],
    vat: `In all three, VAT is 0% if you export services and ${percent(VAT_RATE)} with local clients: it is added on the invoice and does not come out of your net.`,
    ask: 'What to check with your accountant',
    questions: [
      'Whether you can contribute to BPS in the minimum category: BPS takes the higher of the category and “the remuneration received”.',
      'Whether your degree makes you contribute to Caja Profesional: we found no official answer for software engineers or IT graduates.',
      'Whether your activity meets the conditions of the IRAE exemption.',
      'Which FONASA the administrator of your SAS pays, and whether contributions are deducted from IRAE. The simulator does not subtract them, a conservative and unconfirmed criterion.',
      'What the current notional salaries of the Caja are: these are the ones of January 2025.',
    ],
    decree: 'IMPO - Decree 244/025 (Caja Profesional rates)',
    links: [
      ['home', 'Work out your case in the simulator'],
      ['guide', 'Read the guide for IT contractors'],
      ['irpf', 'How IRPF is calculated for contractors'],
    ],
  };
}

export default function Structures() {
  const locale = useLocale();
  const text = content(locale);
  const data = locale === 'es' ? es : en;
  const headers = [text.billed, ...data.comparisonColumns.map((column) => column.label)];
  const netRows = (nets: number[][]) =>
    nets.map((row, i) => [
      formatMoney(EXAMPLE_INCOMES[i], 'USD', locale),
      ...row.map((net) => formatPesos(net, locale)),
    ]);
  const sources = [
    ...data.guideSections.filter(({ id }) => ['bps', 'fonasa', 'irae'].includes(id)).flatMap(({ source }) => source!),
    { label: text.decree, url: CAJA_DECREE },
  ];

  return (
    <TopicPage
      title={text.title}
      answer={text.answer.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      sources={sources}
      links={text.links}
    >
      <TopicSection title={text.differences}>
        <DataTable
          label={text.table}
          headers={[text.dimension, ...data.comparisonColumns.map((column) => column.label)]}
          rows={data.comparisonTableRows.map((row) => [row.label, ...row.values])}
        />
      </TopicSection>

      <TopicSection title={text.nets}>
        <p className="text-sm">{text.assumptions}</p>
        <h3 className="font-round text-lg font-semibold text-ink">{text.without}</h3>
        <DataTable label={text.withoutTable} headers={headers} rows={netRows(exampleFigures.nets)} />
        <h3 className="font-round text-lg font-semibold text-ink">{text.exempt}</h3>
        <DataTable label={text.exemptTable} headers={headers} rows={netRows(exemptNets)} />
        <p className="text-sm">{text.condition}</p>
      </TopicSection>

      <TopicSection title={text.pays}>
        {text.regimes.map(([name, items]) => (
          <div key={name}>
            <h3 className="mb-1 font-round text-lg font-semibold text-ink">{name}</h3>
            <ul className="list-disc space-y-1 pl-5">
              {items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
        <p>{text.vat}</p>
      </TopicSection>

      <TopicSection title={text.ask}>
        <ul className="list-disc space-y-1 pl-5">
          {text.questions.map((question) => (
            <li key={question}>{question}</li>
          ))}
        </ul>
      </TopicSection>
    </TopicPage>
  );
}
