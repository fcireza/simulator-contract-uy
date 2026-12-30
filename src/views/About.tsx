import { IRPF_BRACKETS, SOLIDARITY_FUND, TAX_YEAR } from '../data/taxParameters';
import { formatPercent } from '../utils/format';
import { useLocale } from '../routing/router';
import NewTab from '../components/ui/NewTab';
import { AUTHOR, type Locale } from '../seo/routes';

const TEXT = {
  es: {
    features: [
      [
        `Cálculos ${TAX_YEAR}`,
        `Estimaciones con los valores de ${TAX_YEAR} de BPS, DGI, FONASA y Fondo de Solidaridad.`,
      ],
      ['3 Regímenes', 'Compará Unipersonal y SAS con o sin Caja Profesional.'],
      ['Cotización USD/UYU', 'Obtiene la cotización actual, o usá un valor manual con indicador de disponibilidad.'],
      [
        `${IRPF_BRACKETS.length} Tramos IRPF`,
        `Escala progresiva de ${formatPercent(IRPF_BRACKETS[0].rate, 'es')} a ${formatPercent(IRPF_BRACKETS[IRPF_BRACKETS.length - 1].rate, 'es')}, con deducciones por aportes e hijos.`,
      ],
      ['Situación Familiar', 'Calcula automáticamente FONASA y deducciones según tu familia: cónyuge e hijos.'],
      ['Simulación Inversa', '¿Cuánto necesitás facturar para llevar un neto específico? El simulador te lo dice.'],
      ['100% Responsive', 'Funciona perfecto en desktop, tablet y móvil. Modo oscuro incluido.'],
      [
        'Fondo de Solidaridad',
        `Según la carrera y los años desde el egreso, desde el año ${SOLIDARITY_FUND.firstYear} y con más de ${SOLIDARITY_FUND.minIncomeBpc} BPC (${SOLIDARITY_FUND.additionalMinIncomeBpc} para el adicional de UdelaR).`,
      ],
    ],
    h1: 'Acerca del Simulador',
    lead: [
      'Una herramienta gratuita para ',
      'contractors IT en Uruguay',
      ' que ayuda a calcular el ingreso neto después de impuestos.',
    ],
    createdBy: 'Creado por',
    goal: 'Nuestro Objetivo',
    origin:
      'Este simulador nació de la necesidad de muchos desarrolladores y profesionales IT en Uruguay que trabajan como independientes (contractors) para empresas del exterior.',
    gap: [
      'La mayoría de las herramientas de cálculo fiscal están diseñadas para empleados en relación de dependencia. Este proyecto busca ',
      'llenar ese vacío',
      ' y facilitar la toma de decisiones informadas sobre el régimen impositivo más conveniente.',
    ],
    disclaimer: 'Disclaimer Importante',
    estimate: [
      'Este simulador es una ',
      'herramienta informativa',
      ' y NO sustituye el asesoramiento fiscal profesional. Los cálculos son estimaciones y pueden variar según tu situación particular.',
    ],
    ask: ['Para decisiones fiscales importantes, ', 'consultá siempre con un contador', '.'],
  },
  en: {
    features: [
      [
        `${TAX_YEAR} calculations`,
        `Estimates with the ${TAX_YEAR} values of BPS, DGI, FONASA and Fondo de Solidaridad.`,
      ],
      [
        '3 Regimes',
        'Compare Unipersonal (sole proprietorship) and SAS (simplified company), with or without Caja Profesional (professionals’ pension fund).',
      ],
      [
        'USD/UYU rate',
        'It gets the current rate, or you can type your own, and it says when the rate is not available.',
      ],
      [
        `${IRPF_BRACKETS.length} IRPF brackets`,
        `A progressive personal income tax scale from ${formatPercent(IRPF_BRACKETS[0].rate, 'en')} to ${formatPercent(IRPF_BRACKETS[IRPF_BRACKETS.length - 1].rate, 'en')}, with deductions for contributions and children.`,
      ],
      ['Family Situation', 'FONASA and deductions are worked out from your family: spouse and children.'],
      ['Reverse Simulation', 'How much do you need to invoice to take home a given net? The simulator tells you.'],
      ['100% Responsive', 'It works on desktop, tablet and phone. Dark mode included.'],
      [
        'Fondo de Solidaridad',
        `By degree and years since graduation, from year ${SOLIDARITY_FUND.firstYear} and with more than ${SOLIDARITY_FUND.minIncomeBpc} BPC (${SOLIDARITY_FUND.additionalMinIncomeBpc} for the UdelaR additional amount).`,
      ],
    ],
    h1: 'About the Simulator',
    lead: ['A free tool for ', 'IT contractors in Uruguay', ' that helps work out net income after taxes.'],
    createdBy: 'Created by',
    goal: 'Our Goal',
    origin:
      'This simulator was born from the need of many developers and IT professionals in Uruguay who work independently, as contractors, for companies abroad.',
    gap: [
      'Most tax tools are designed for employees. This project aims to ',
      'fill that gap',
      ' and to help make informed decisions about which tax regime suits you best.',
    ],
    disclaimer: 'Important Disclaimer',
    estimate: [
      'This simulator is an ',
      'informational tool',
      ' and does NOT replace professional tax advice. The results are estimates and can vary with your particular situation.',
    ],
    ask: ['For important tax decisions, ', 'always check with an accountant', '.'],
  },
};

const features = (locale: Locale) => {
  const text = TEXT[locale];
  return [
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      ),
      title: text.features[0][0],
      description: text.features[0][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
          />
        </svg>
      ),
      title: text.features[1][0],
      description: text.features[1][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
          />
        </svg>
      ),
      title: text.features[2][0],
      description: text.features[2][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      title: text.features[3][0],
      description: text.features[3][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      title: text.features[4][0],
      description: text.features[4][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      ),
      title: text.features[5][0],
      description: text.features[5][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      ),
      title: text.features[6][0],
      description: text.features[6][1],
    },
    {
      icon: (
        <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
      title: text.features[7][0],
      description: text.features[7][1],
    },
  ];
};

export default function About() {
  const locale = useLocale();
  const text = TEXT[locale];

  return (
    <div className="mx-auto max-w-4xl pt-6 text-muted">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="mb-4 font-round text-3xl font-bold text-ink sm:text-4xl">{text.h1}</h1>
        <p className="text-lg max-w-2xl mx-auto">
          {text.lead[0]}
          <span className="font-semibold text-key">{text.lead[1]}</span>
          {text.lead[2]}
        </p>
        <p className="mt-2 text-sm">
          {text.createdBy}{' '}
          <a
            href={AUTHOR.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {AUTHOR.name}
            <NewTab />
          </a>
        </p>
      </div>

      {/* Mission Section - Moved to first place */}
      <div className="mb-8 rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="mb-4 font-round text-xl font-bold text-ink">
          <svg
            aria-hidden="true"
            className="w-6 h-6 inline mr-2 text-key"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 6c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6-2.69-6-6-6z"
            />
            <circle cx="12" cy="12" r="2" fill="currentColor" />
          </svg>
          {text.goal}
        </h2>
        <p className="mb-4">{text.origin}</p>
        <p>
          {text.gap[0]}
          <span className="font-medium">{text.gap[1]}</span>
          {text.gap[2]}
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {features(locale).map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-line bg-surface p-5">
            <div className="mb-3 text-key">{feature.icon}</div>
            <h2 className="mb-2 font-round text-base font-semibold text-ink">{feature.title}</h2>
            <p className="text-sm">{feature.description}</p>
          </div>
        ))}
      </div>

      {/* Disclaimer */}
      <div className="rounded-2xl border-l-4 border-key bg-surface p-6">
        <h2 className="mb-2 font-round font-semibold text-ink">
          <svg
            aria-hidden="true"
            className="w-6 h-6 inline mr-2 text-key"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          {text.disclaimer}
        </h2>
        <p className="text-sm">
          {text.estimate[0]}
          <span className="font-medium">{text.estimate[1]}</span>
          {text.estimate[2]}
        </p>
        <p className="text-sm mt-2">
          {text.ask[0]}
          <span className="font-medium">{text.ask[1]}</span>
          {text.ask[2]}
        </p>
      </div>
    </div>
  );
}
