import Link from '../../routing/Link';
import { BPS, DIVIDEND_TAX_RATE, IRAE_RATE, NOTIONAL_INCOME_SHARE, VAT_RATE } from '../../data/taxParameters';
import type { TaxRegime } from '../../utils/taxCalculator';
import { formatPercent as percent } from '../../utils/format';

const companyTaxes = `La sociedad paga IRAE (${percent(IRAE_RATE)}) e impuesto a los dividendos (${percent(DIVIDEND_TAX_RATE)})`;

const regimes: { id: TaxRegime; name: string; text: string }[] = [
  {
    id: 'unipersonal',
    name: 'Unipersonal',
    text: `Facturás a tu nombre y respondés con tu patrimonio. Pagás IRPF progresivo sobre el ${percent(NOTIONAL_INCOME_SHARE)} de lo facturado, BPS y FONASA.`,
  },
  {
    id: 'sas-sin-caja',
    name: 'SAS sin Caja',
    text: `${companyTaxes}. Como administrador aportás a BPS (${percent(BPS.retirementRate)} + ${percent(BPS.frlRate)} FRL) y un FONASA fijo.`,
  },
  {
    id: 'sas-con-caja',
    name: 'SAS con Caja',
    text: `${companyTaxes}. Aportás a la Caja Profesional en lugar de BPS.`,
  },
];

const taxes = [
  ['irpf', 'IRPF'],
  ['irae', 'IRAE y dividendos'],
  ['bps', 'BPS'],
  ['fonasa', 'FONASA'],
  ['iva', 'IVA'],
  ['fondo-solidaridad', 'Fondo de Solidaridad'],
];

const textLink = 'inline-flex min-h-11 items-center font-semibold text-key underline underline-offset-4';

export default function RegimeSummary() {
  return (
    <section aria-labelledby="regime-summary-title" className="mt-10 text-center">
      <h2 id="regime-summary-title" className="mb-4 font-round text-2xl font-bold text-ink">
        Unipersonal o SAS: qué pagás en cada una
      </h2>
      <ul className="grid gap-3 text-left sm:grid-cols-3">
        {regimes.map(({ id, name, text }) => (
          <li key={id} className="flex flex-col rounded-3xl border border-line bg-surface px-5 py-4">
            <h3 className="mb-1 font-round text-lg font-semibold text-ink">{name}</h3>
            <p className="mb-2 grow text-[15px] text-muted">{text}</p>
            <Link to="/guia" hash={id} className={textLink}>
              Ver {name} en la guía
            </Link>
          </li>
        ))}
      </ul>
      <p className="mx-auto mt-4 max-w-[62ch] text-[15px] text-muted">
        El IVA es 0% si exportás servicios y {percent(VAT_RATE)} a clientes de Uruguay. Mirá cada impuesto en la guía:
      </p>
      <ul className="flex flex-wrap justify-center gap-x-5">
        {taxes.map(([id, label]) => (
          <li key={id}>
            <Link to="/guia" hash={id} className={textLink}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
