import { useState, useCallback, useEffect } from 'react';
import * as esGuide from '../data/guideData';
import * as enGuide from '../data/guideData.en';
import type { StructureDimensions } from '../data/guideData';
import { Byline, DataTable, Disclaimer, Sources } from '../components/content/Article';
import { IconWarning } from '../components/content/IconWarning';
import Link from '../routing/Link';
import { useLocale } from '../routing/router';
import { pathFor, type Page } from '../seo/routes';

// ============================================
// Inline SVG Icons (replacing emoji)
// ============================================

const IconUser = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const IconBuilding = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1"
    />
  </svg>
);

const IconCaja = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const IconBps = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    />
  </svg>
);

const IconChart = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

const IconCalculator = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
    />
  </svg>
);

const IconLightbulb = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
  </svg>
);

const IconCompare = () => (
  <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
    />
  </svg>
);

// ============================================
// Categories with section groupings
// ============================================

interface CategoryDef {
  id: string;
  icon: React.ReactNode;
}

const categories: CategoryDef[] = [
  { id: 'intro', icon: <IconUser /> },
  { id: 'regimenes', icon: <IconBuilding /> },
  { id: 'comparativa', icon: <IconCompare /> },
  { id: 'recomendaciones', icon: <IconLightbulb /> },
  { id: 'consideraciones', icon: <IconWarning /> },
  { id: 'impuestos', icon: <IconChart /> },
  { id: 'simulacion', icon: <IconCalculator /> },
];

/** Sections with a page of their own */
const TOPICS: Record<string, Page> = { regimenes: 'structures', impuestos: 'irpf' };

const TEXT = {
  es: {
    data: esGuide,
    h1: 'Guía para contractors IT en Uruguay',
    intro: [
      'Todo lo que necesitás saber sobre ',
      'impuestos y regímenes',
      ' para trabajar como independiente en Uruguay.',
    ],
    hint: 'Clickeá en cada sección para expandir',
    categories: {
      intro: '¿Qué es un Contractor IT?',
      regimenes: 'Unipersonal o SAS: diferencias',
      comparativa: 'Tabla Comparativa',
      recomendaciones: 'Ejemplos por Ingreso',
      consideraciones: 'Consideraciones Importantes',
      impuestos: 'Cuánto IRPF, BPS y FONASA paga un contractor',
      simulacion: 'Simulación',
    } as Record<string, string>,
    dimensions: {
      tributacion: 'Tributación',
      costos: 'Costos',
      salud: 'Salud / Cobertura Médica',
      jubilacion: 'Jubilación',
      riesgo: 'Riesgo',
      escalabilidad: 'Escalabilidad',
      optimizacionFiscal: 'Optimización Fiscal',
    },
    pros: 'Ventajas',
    cons: 'Desventajas',
    tableLabel: 'Tabla comparativa',
    dimension: 'Dimensión',
    examplesLabel: 'Ejemplos por ingreso',
    billing: 'Facturación',
    tryIt: 'Probalo en el simulador',
    topics: {
      regimenes: 'Comparación completa: Unipersonal o SAS',
      impuestos: 'El IRPF paso a paso, con un ejemplo',
    } as Record<string, string>,
  },
  en: {
    data: enGuide,
    h1: 'Guide for IT contractors in Uruguay',
    intro: [
      'Everything you need to know about ',
      'taxes and regimes',
      ' to work as an independent contractor in Uruguay.',
    ],
    hint: 'Click each section to expand it',
    categories: {
      intro: 'What is an IT contractor?',
      regimenes: 'Unipersonal or SAS: differences',
      comparativa: 'Comparison Table',
      recomendaciones: 'Examples by Income',
      consideraciones: 'Important Considerations',
      impuestos: 'How much IRPF, BPS and FONASA a contractor pays',
      simulacion: 'Simulation',
    } as Record<string, string>,
    dimensions: {
      tributacion: 'Taxes',
      costos: 'Costs',
      salud: 'Health / Medical Coverage',
      jubilacion: 'Retirement',
      riesgo: 'Risk',
      escalabilidad: 'Scalability',
      optimizacionFiscal: 'Tax Efficiency',
    },
    pros: 'Advantages',
    cons: 'Disadvantages',
    tableLabel: 'Comparison table',
    dimension: 'Dimension',
    examplesLabel: 'Examples by income',
    billing: 'Billing',
    tryIt: 'Try it in the simulator',
    topics: {
      regimenes: 'Full comparison: Unipersonal vs SAS',
      impuestos: 'IRPF step by step, with an example',
    } as Record<string, string>,
  },
};

// ============================================
// Structure section renderers (7 dimensions)
// ============================================

function renderDimensions(dims: StructureDimensions, labels: StructureDimensions) {
  const items = [
    {
      label: labels.tributacion,
      value: dims.tributacion,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: labels.costos,
      value: dims.costos,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
    },
    {
      label: labels.salud,
      value: dims.salud,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      ),
    },
    {
      label: labels.jubilacion,
      value: dims.jubilacion,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      ),
    },
    {
      label: labels.riesgo,
      value: dims.riesgo,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
          />
        </svg>
      ),
    },
    {
      label: labels.escalabilidad,
      value: dims.escalabilidad,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      label: labels.optimizacionFiscal,
      value: dims.optimizacionFiscal,
      icon: (
        <svg aria-hidden="true" className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl bg-raised p-3">
          <h4 className="mb-1 flex items-center gap-1.5 font-round text-sm font-semibold text-ink">
            <span className="text-key">{item.icon}</span>
            <span>{item.label}</span>
          </h4>
          <p className="text-sm leading-relaxed">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

function renderProsCons(pros: string[], cons: string[], titles: { pros: string; cons: string }) {
  return (
    <div className="grid sm:grid-cols-2 gap-4 mt-4">
      <div>
        <h4 className="mb-2 flex items-center gap-1.5 font-round text-sm font-semibold text-up">
          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {titles.pros}
        </h4>
        <ul className="space-y-1">
          {pros.map((pro, i) => (
            <li key={i} className="flex items-start gap-1 text-sm">
              <span className="text-up mt-0.5 shrink-0">•</span>
              <span>{pro}</span>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="mb-2 flex items-center gap-1.5 font-round text-sm font-semibold text-down">
          <svg aria-hidden="true" className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {titles.cons}
        </h4>
        <ul className="space-y-1">
          {cons.map((con, i) => (
            <li key={i} className="flex items-start gap-1 text-sm">
              <span className="text-down mt-0.5 shrink-0">•</span>
              <span>{con}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const cardClass = 'rounded-2xl border border-line bg-surface';
const toggleClass = 'flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left';
const sectionTitle = 'font-round text-lg font-semibold text-ink';
const chevronClass = 'h-5 w-5 shrink-0 transform transition-transform motion-reduce:transition-none';
const textLink = 'inline-flex min-h-11 items-center underline underline-offset-4';

const hashTargets = new Set<string>([
  ...esGuide.structureDataList.map((sd) => sd.regime),
  ...esGuide.guideSections.map((section) => section.id),
]);

interface GuideCardProps {
  id: string;
  /** Id of the wrapper, which a URL hash can point to */
  anchor?: string;
  title: string;
  icon: React.ReactNode;
  open: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

function GuideCard({ id, anchor, title, icon, open, onToggle, children }: GuideCardProps) {
  return (
    <div id={anchor} className={cardClass}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`guide-${id}`}
          onClick={() => onToggle(id)}
          className={toggleClass}
        >
          <span className="flex items-center gap-4">
            <span className="text-key">{icon}</span>
            <span className={sectionTitle}>{title}</span>
          </span>
          <svg
            aria-hidden="true"
            className={`${chevronClass} ${open ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </h3>

      <div id={`guide-${id}`} hidden={!open} className="px-6 pb-5 pt-0">
        {children}
      </div>
    </div>
  );
}

// ============================================
// Main Guide Component
// ============================================

export default function Guide() {
  const locale = useLocale();
  const text = TEXT[locale];
  const {
    guideSections,
    guideIntroContent,
    guideIntroSource,
    structureDataList,
    comparisonTableRows,
    comparisonColumns,
    incomeRules,
    incomeExamplesNote,
    importantConsiderations,
  } = text.data;
  const [expandedSection, setExpandedSection] = useState<string | null>('intro-card');

  // A new object on every hash read, so that the same section scrolls into view again
  const [target, setTarget] = useState<{ id: string } | null>(null);

  const handleToggleSection = useCallback((id: string) => {
    setExpandedSection((prev) => (prev === id ? null : id));
  }, []);

  useEffect(() => {
    const openFromHash = () => {
      const id = window.location.hash.slice(1);
      if (!hashTargets.has(id)) return;
      setExpandedSection(id);
      setTarget({ id });
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  // After the commit: closing the previous card moves the target
  useEffect(() => {
    if (target) document.getElementById(target.id)?.scrollIntoView?.();
  }, [target]);

  return (
    <div className="mx-auto max-w-4xl pt-6 text-muted">
      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="mb-4 font-round text-3xl font-bold text-ink sm:text-4xl">{text.h1}</h1>
        <p className="text-lg max-w-2xl mx-auto">
          {text.intro[0]}
          <span className="font-semibold text-key">{text.intro[1]}</span>
          {text.intro[2]}
        </p>
        <p className="text-sm mt-2">{text.hint}</p>
        <Byline />
      </div>

      {/* Sections by Category */}
      <div className="space-y-8">
        {categories.map((category) => (
          <div key={category.id} className="mb-8">
            <h2 className="mb-4 flex items-center gap-2 font-round text-2xl font-bold text-ink">
              <span className="text-key">{category.icon}</span>
              <span>{text.categories[category.id]}</span>
            </h2>

            <div className="space-y-3">
              {/* Intro Card (special rendering) */}
              {category.id === 'intro' && (
                <GuideCard
                  id="intro-card"
                  title={text.categories[category.id]}
                  icon={<IconUser />}
                  open={expandedSection === 'intro-card'}
                  onToggle={handleToggleSection}
                >
                  <p className="leading-relaxed mb-4 whitespace-pre-line">{guideIntroContent}</p>
                  <Sources links={guideIntroSource} />
                </GuideCard>
              )}

              {/* Structure Detail Sections (3 deep sections) */}
              {category.id === 'regimenes' &&
                structureDataList.map((sd) => (
                  <GuideCard
                    key={sd.regime}
                    id={sd.regime}
                    anchor={sd.regime}
                    title={sd.name}
                    icon={
                      sd.regime === 'unipersonal' ? (
                        <IconUser />
                      ) : sd.regime === 'sas-con-caja' ? (
                        <IconCaja />
                      ) : (
                        <IconBps />
                      )
                    }
                    open={expandedSection === sd.regime}
                    onToggle={handleToggleSection}
                  >
                    <div className="space-y-4">
                      <p className="text-sm leading-relaxed">{sd.description}</p>

                      {/* 7 Dimensions */}
                      {renderDimensions(sd.dimensions, text.dimensions)}

                      {/* Pros / Cons */}
                      {renderProsCons(sd.pros, sd.cons, text)}
                    </div>
                  </GuideCard>
                ))}

              {/* Comparison Table */}
              {category.id === 'comparativa' && (
                <div className={`${cardClass} p-6`}>
                  <DataTable
                    label={text.tableLabel}
                    headers={[text.dimension, ...comparisonColumns.map((column) => column.label)]}
                    rows={comparisonTableRows.map((row) => [row.label, ...row.values])}
                  />
                </div>
              )}

              {/* Recommendations */}
              {category.id === 'recomendaciones' && (
                <div className={`${cardClass} p-6`}>
                  <p className="mb-4 text-sm">{incomeExamplesNote}</p>
                  <DataTable
                    label={text.examplesLabel}
                    headers={[text.billing, ...comparisonColumns.map((column) => column.label)]}
                    rows={incomeRules.map(({ incomeRange, nets }) => [incomeRange, ...nets])}
                  />
                </div>
              )}

              {/* Important Considerations */}
              {category.id === 'consideraciones' && (
                <div className="space-y-4">
                  {importantConsiderations.map((caveat) => (
                    <div key={caveat.id} className="rounded-2xl border-l-4 border-key bg-surface p-6">
                      <h3 className="mb-2 flex items-center gap-2 font-round text-sm font-bold text-ink">
                        <IconWarning />
                        {caveat.title}
                      </h3>
                      <p className="text-sm leading-relaxed">{caveat.content}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Regular guide sections (impuestos, simulacion) */}
              {guideSections
                .filter((section) => section.category === category.id)
                .map((section) => (
                  <GuideCard
                    key={section.id}
                    id={section.id}
                    anchor={section.id}
                    title={section.title}
                    icon={<IconChart />}
                    open={expandedSection === section.id}
                    onToggle={handleToggleSection}
                  >
                    <p className="leading-relaxed mb-4 whitespace-pre-line">{section.content}</p>
                    {section.source ? (
                      <Sources links={section.source} />
                    ) : (
                      <p className="border-t border-line pt-3 text-xs">
                        <Link to={pathFor('home', locale)} className={textLink}>
                          {text.tryIt}
                        </Link>
                      </p>
                    )}
                  </GuideCard>
                ))}
            </div>
            {TOPICS[category.id] && (
              <p className="mt-2">
                <Link to={pathFor(TOPICS[category.id], locale)} className={`${textLink} font-semibold text-key`}>
                  {text.topics[category.id]}
                </Link>
              </p>
            )}
          </div>
        ))}
      </div>

      <Disclaimer subject="guide" />
    </div>
  );
}
