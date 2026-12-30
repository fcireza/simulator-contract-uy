import Link from '../../routing/Link';
import { BPS, DIVIDEND_TAX_RATE, IRAE_RATE, NOTIONAL_INCOME_SHARE, VAT_RATE } from '../../data/taxParameters';
import type { TaxRegime } from '../../utils/taxCalculator';
import { useLocale } from '../../routing/router';
import { pathFor, type Locale } from '../../seo/routes';
import { formatPercent } from '../../utils/format';

const irae = (locale: Locale) => formatPercent(IRAE_RATE, locale);
const dividends = (locale: Locale) => formatPercent(DIVIDEND_TAX_RATE, locale);
const retirement = (locale: Locale) =>
  `${formatPercent(BPS.retirementRate, locale)} + ${formatPercent(BPS.frlRate, locale)} FRL`;

const companyTaxes = {
  es: `La sociedad paga IRAE (${irae('es')}) e impuesto a los dividendos (${dividends('es')})`,
  en: `The company pays IRAE, the corporate income tax (${irae('en')}), and dividend tax (${dividends('en')})`,
};

const taxes = (irpf: string, irae: string, vat: string) => [
  ['irpf', irpf],
  ['irae', irae],
  ['bps', 'BPS'],
  ['fonasa', 'FONASA'],
  ['iva', vat],
  ['fondo-solidaridad', 'Fondo de Solidaridad'],
];

const TEXT: Record<
  Locale,
  {
    title: string;
    regimes: { id: TaxRegime; name: string; text: string }[];
    see: (name: string) => string;
    vat: string;
    taxes: string[][];
  }
> = {
  es: {
    title: 'Unipersonal o SAS: qué pagás en cada una',
    regimes: [
      {
        id: 'unipersonal',
        name: 'Unipersonal',
        text: `Facturás a tu nombre y respondés con tu patrimonio. Pagás IRPF progresivo sobre el ${formatPercent(NOTIONAL_INCOME_SHARE, 'es')} de lo facturado, BPS y FONASA.`,
      },
      {
        id: 'sas-sin-caja',
        name: 'SAS sin Caja',
        text: `${companyTaxes.es}. Como administrador aportás a BPS (${retirement('es')}) y un FONASA fijo.`,
      },
      {
        id: 'sas-con-caja',
        name: 'SAS con Caja',
        text: `${companyTaxes.es}. Aportás a la Caja Profesional en lugar de BPS.`,
      },
    ],
    see: (name) => `Ver ${name} en la guía`,
    vat: `El IVA es 0% si exportás servicios y ${formatPercent(VAT_RATE, 'es')} a clientes de Uruguay. Mirá cada impuesto en la guía:`,
    taxes: taxes('IRPF', 'IRAE y dividendos', 'IVA'),
  },
  en: {
    title: 'Unipersonal or SAS: what you pay in each',
    regimes: [
      {
        id: 'unipersonal',
        name: 'Unipersonal',
        text: `A sole proprietorship: you invoice in your own name and answer with your assets. You pay IRPF, the progressive personal income tax, on ${formatPercent(NOTIONAL_INCOME_SHARE, 'en')} of what you invoice, plus BPS and FONASA.`,
      },
      {
        id: 'sas-sin-caja',
        name: 'SAS without Caja',
        text: `A simplified company. ${companyTaxes.en}. As administrator you contribute to BPS (${retirement('en')}) and pay a fixed FONASA.`,
      },
      {
        id: 'sas-con-caja',
        name: 'SAS with Caja',
        text: `${companyTaxes.en}. You contribute to Caja Profesional, the professionals’ pension fund, instead of BPS.`,
      },
    ],
    see: (name) => `See ${name} in the guide`,
    vat: `VAT is 0% if you export services and ${formatPercent(VAT_RATE, 'en')} for clients in Uruguay. Look up each tax in the guide:`,
    taxes: taxes('IRPF', 'IRAE and dividends', 'VAT'),
  },
};

const textLink = 'inline-flex min-h-11 items-center font-semibold text-key underline underline-offset-4';

export default function RegimeSummary() {
  const locale = useLocale();
  const summary = TEXT[locale];
  const guide = pathFor('guide', locale);

  return (
    <section aria-labelledby="regime-summary-title" className="mt-10 text-center">
      <h2 id="regime-summary-title" className="mb-4 font-round text-2xl font-bold text-ink">
        {summary.title}
      </h2>
      <ul className="grid gap-3 text-left sm:grid-cols-3">
        {summary.regimes.map(({ id, name, text }) => (
          <li key={id} className="flex flex-col rounded-3xl border border-line bg-surface px-5 py-4">
            <h3 className="mb-1 font-round text-lg font-semibold text-ink">{name}</h3>
            <p className="mb-2 grow text-[15px] text-muted">{text}</p>
            <Link to={guide} hash={id} className={textLink}>
              {summary.see(name)}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-[62ch] text-[15px] text-muted">{summary.vat}</p>
      <ul className="flex flex-wrap justify-center gap-x-5">
        {summary.taxes.map(([id, label]) => (
          <li key={id}>
            <Link to={guide} hash={id} className={textLink}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
