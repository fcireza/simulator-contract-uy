import { useState } from 'react';
import TaxBreakdown from './TaxBreakdown';
import EstimateNotices from './EstimateNotices';
import type { TaxBreakdownData } from './taxLines';
import ThemeCard from '../ui/ThemeCard';
import Dialog from '../ui/Dialog';
import Tooltip from '../ui/Tooltip';
import { formatUyu, formatUsd } from '../../utils/format';
import { useDarkModeContext } from '../../hooks/DarkModeContext';
import { quickGuide } from '../../data/guideData';
import { TAX_YEAR } from '../../data/taxParameters';
import { navigate } from '../../routing/router';

const REGIME_LABELS: Record<string, string> = {
  unipersonal: 'Unipersonal',
  'sas-con-caja': 'SAS con Caja Profesional',
  'sas-sin-caja': 'SAS sin Caja (BPS)',
};

const REGIME_DESCRIPTIONS: Record<string, string> = {
  unipersonal: 'IRPF + BPS y FONASA; IRPF y FONASA sobre el 70% de lo facturado',
  'sas-con-caja': 'IRAE y dividendos + Caja Profesional sobre sueldo ficto',
  'sas-sin-caja': 'IRAE y dividendos + BPS y FONASA del administrador',
};

// --- Unified props for both simulation modes ---
interface ResultsProps {
  // Core financial data
  grossIncomeUyu: number;
  /** Required gross in USD (reverse mode) */
  grossIncomeUsd?: number;
  netIncomeUyu: number;
  netIncomeUsd: number;

  // Tax breakdown data
  taxData: TaxBreakdownData;

  // Context
  exchangeRate: number;
  regime: 'unipersonal' | 'sas-con-caja' | 'sas-sin-caja';

  // Mode
  mode?: 'normal' | 'reverse';

  // Callbacks (optional - only shown when provided)
  onCompare?: () => void;

  // BPC value used in calculation
  bpc?: number;

  // Active currency for display emphasis
  currency?: 'USD' | 'UYU';
}

export default function Results({
  grossIncomeUyu,
  grossIncomeUsd = 0,
  netIncomeUyu,
  netIncomeUsd,
  taxData,
  exchangeRate,
  regime,
  mode = 'normal',
  onCompare,
  bpc,
  currency = 'USD',
}: ResultsProps) {
  const { darkMode } = useDarkModeContext();
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  // --- Computed values ---
  const netPercent = grossIncomeUyu > 0 ? (netIncomeUyu / grossIncomeUyu) * 100 : 0;

  const totalTaxes =
    (taxData.bpsFonasa ?? 0) +
    (taxData.irpf ?? 0) +
    (taxData.cajaProfesional ?? 0) +
    (taxData.irae ?? 0) +
    (taxData.dividendTax ?? 0) +
    (taxData.fondoSolidaridad ?? 0);

  const totalServices = (taxData.accountantCost ?? 0) + (taxData.facturacionCost ?? 0);

  const taxPercent = grossIncomeUyu > 0 ? (totalTaxes / grossIncomeUyu) * 100 : 0;
  const servicesPercent = grossIncomeUyu > 0 ? (totalServices / grossIncomeUyu) * 100 : 0;

  // --- Labels by mode ---
  const isReverse = mode === 'reverse';
  const highlightLabel = isReverse ? 'Ingreso Bruto Necesario' : 'Ingreso Neto Estimado';
  const highlightAmount = isReverse ? grossIncomeUyu : netIncomeUyu;
  const highlightAmountUsd = isReverse ? grossIncomeUsd : netIncomeUsd;
  const contextTitle = isReverse ? 'Simulación Inversa' : 'Simulación';
  const takeHomeLabel = isReverse ? 'del bruto se va en impuestos y gastos' : 'del bruto queda en tu bolsillo';
  const takeHomeValue = isReverse ? (100 - netPercent).toFixed(1) : netPercent.toFixed(1);

  // --- Theme classes ---
  const infoBtnClass = darkMode
    ? 'bg-gray-700 text-gray-400 hover:bg-gray-600'
    : 'bg-gray-50 text-gray-500 hover:bg-gray-100';
  const navBtnClass = darkMode
    ? 'bg-primary-600 hover:bg-primary-500 text-white'
    : 'bg-primary-500 hover:bg-primary-600 text-white';
  const closeBtnClass = darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800';
  const modalContentBg = darkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-800';

  return (
    <ThemeCard className="max-w-lg mx-auto space-y-5">
      {/* ── 1. CONTEXT HEADER ── */}
      <div className={'pb-3 border-b ' + (darkMode ? 'border-gray-700' : 'border-gray-200')}>
        <p className={'text-xs uppercase tracking-wider ' + (darkMode ? 'text-gray-500' : 'text-gray-400')}>
          {contextTitle}
        </p>
        <p className={'text-sm ' + (darkMode ? 'text-gray-400' : 'text-gray-500')}>
          {REGIME_LABELS[regime]}
          <span className="block text-xs opacity-70">{REGIME_DESCRIPTIONS[regime]}</span>
        </p>
      </div>

      {/* ── 2. HIGHLIGHT CARD ── */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white space-y-1">
        <p className="text-sm opacity-80 font-medium">{highlightLabel}</p>
        {currency === 'USD' ? (
          <>
            <p className="text-4xl font-extrabold tracking-tight">{formatUsd(highlightAmountUsd)}</p>
            <p className="text-lg font-medium opacity-90">{formatUyu(highlightAmount)}</p>
          </>
        ) : (
          <>
            <p className="text-4xl font-extrabold tracking-tight">{formatUyu(highlightAmount)}</p>
            <p className="text-lg font-medium opacity-90">{formatUsd(highlightAmountUsd)}</p>
          </>
        )}
        {!isReverse && (
          <div className="flex items-baseline gap-2 mt-2 pt-2 border-t border-white/20">
            <span className="text-2xl font-bold">{takeHomeValue}%</span>
            <span className="text-sm opacity-80">{takeHomeLabel}</span>
          </div>
        )}
        <p className="text-xs opacity-70 mt-1">*Después de impuestos, aportes y gastos mensuales</p>
      </div>

      {netIncomeUyu === 0 && grossIncomeUyu > 0 && (
        <p role="status" className={'text-sm ' + (darkMode ? 'text-yellow-300' : 'text-yellow-700')}>
          Los aportes, impuestos y gastos superan lo facturado, por eso el neto figura en $0: la diferencia sale de tu
          bolsillo.
        </p>
      )}

      <EstimateNotices regimes={[regime]} />

      {/* ── 3. VISUAL BREAKDOWN BAR (3 segments) ── */}
      {grossIncomeUyu > 0 && (
        <div className="space-y-2">
          <p
            className={
              'text-xs font-semibold uppercase tracking-wider ' + (darkMode ? 'text-gray-400' : 'text-gray-500')
            }
          >
            A dónde va tu dinero
          </p>
          <div className="flex h-5 rounded-full overflow-hidden">
            <div
              className="bg-green-500 transition-all duration-700"
              style={{ width: netPercent + '%' }}
              title={'Neto: ' + netPercent.toFixed(1) + '%'}
            />
            {taxPercent > 0 && (
              <div
                className="bg-red-400 transition-all duration-700"
                style={{ width: taxPercent + '%' }}
                title={'Impuestos: ' + taxPercent.toFixed(1) + '%'}
              />
            )}
            {servicesPercent > 0 && (
              <div
                className="bg-amber-400 transition-all duration-700"
                style={{ width: servicesPercent + '%' }}
                title={'Servicios: ' + servicesPercent.toFixed(1) + '%'}
              />
            )}
          </div>
          <div className="flex justify-between text-xs">
            <div className="flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500" />
              <span className={darkMode ? 'text-green-400' : 'text-green-600'}>
                Neto <strong>{netPercent.toFixed(1)}%</strong>
              </span>
            </div>
            {taxPercent > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-red-400" />
                <span className={darkMode ? 'text-red-400' : 'text-red-500'}>
                  Impuestos <strong>{taxPercent.toFixed(1)}%</strong>
                </span>
              </div>
            )}
            {servicesPercent > 0 && (
              <div className="flex items-center gap-1">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400" />
                <span className={darkMode ? 'text-amber-400' : 'text-amber-600'}>
                  Gastos <strong>{servicesPercent.toFixed(1)}%</strong>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── 4. EFFECTIVE TAX RATE ── */}
      {taxData.effectiveTaxRate !== undefined && (
        <div
          className={
            'flex justify-between items-center py-3 px-4 rounded-lg ' + (darkMode ? 'bg-purple-900/30' : 'bg-purple-50')
          }
        >
          <div>
            <p className={'text-sm font-semibold ' + (darkMode ? 'text-purple-200' : 'text-purple-800')}>
              Tasa Efectiva Total
            </p>
            <p className={'text-xs ' + (darkMode ? 'text-purple-300/70' : 'text-purple-600/70')}>
              Carga impositiva real sobre el bruto
            </p>
          </div>
          <span className={'text-2xl font-bold ' + (darkMode ? 'text-purple-300' : 'text-purple-700')}>
            {taxData.effectiveTaxRate}%
          </span>
        </div>
      )}

      {/* ── 5. COMPARISON BUTTON (only normal mode) ── */}
      {onCompare && (
        <button
          type="button"
          onClick={onCompare}
          className={
            'w-full flex items-center justify-between p-3 rounded-lg border transition-colors ' +
            (darkMode
              ? 'border-primary-800 bg-primary-900/20 text-primary-300 hover:bg-primary-900/40'
              : 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100')
          }
        >
          <div className="flex items-center gap-2">
            <svg
              className="w-5 h-5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            <span className="text-sm font-medium">Comparar regímenes impositivos</span>
          </div>
          <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* ── 6. TAX BREAKDOWN (collapsible) ── */}
      <div className={'border-t pt-3 ' + (darkMode ? 'border-gray-700' : 'border-gray-200')}>
        <button
          type="button"
          aria-expanded={showBreakdown}
          onClick={() => setShowBreakdown(!showBreakdown)}
          className={
            'w-full flex items-center justify-between text-sm font-medium ' +
            (darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900')
          }
        >
          <span>Ver desglose detallado</span>
          <svg
            className={'w-4 h-4 transition-transform duration-200 ' + (showBreakdown ? 'rotate-180' : '')}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {showBreakdown && (
          <div className="mt-3">
            <TaxBreakdown
              data={taxData}
              grossIncome={grossIncomeUyu}
              exchangeRate={exchangeRate}
              darkMode={darkMode}
              bpc={bpc}
              currency={currency}
            />
          </div>
        )}
      </div>

      {/* ── 7. GUIDE BUTTON ── */}
      <button
        type="button"
        onClick={() => setInfoModalOpen(true)}
        className={'text-xs p-3 rounded w-full text-center font-medium transition-colors ' + infoBtnClass}
      >
        Ver guía completa de impuestos →
      </button>

      {/* ── INFO MODAL ── */}
      {infoModalOpen && (
        <Dialog
          label={`Guía de Impuestos ${TAX_YEAR}`}
          onClose={() => setInfoModalOpen(false)}
          overlayClassName="bg-black/50 z-50"
          className={'max-w-lg max-h-[80vh] overflow-y-auto rounded-xl p-6 ' + modalContentBg}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Guía de Impuestos {TAX_YEAR}</h3>
            <button
              type="button"
              onClick={() => setInfoModalOpen(false)}
              className={'text-2xl ' + closeBtnClass}
              aria-label="Cerrar guía"
            >
              ×
            </button>
          </div>

          <div className="space-y-4 text-sm max-h-[60vh] overflow-y-auto pr-2">
            {quickGuide.map(({ term, explanation, title, lines }) => (
              <div key={term}>
                <h4 className="font-semibold">
                  <Tooltip content={explanation}>
                    <span className="border-b border-dotted">{term}</span>
                  </Tooltip>{' '}
                  {title}
                </h4>
                <ul className="ml-4 list-disc">
                  {lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}

            <div className="pt-2 text-xs text-gray-500">*Valores estimados. Confirmalos con un contador.</div>
          </div>

          <button
            type="button"
            onClick={() => {
              setInfoModalOpen(false);
              navigate('/guia');
            }}
            className={'w-full mt-4 py-3 px-4 rounded-lg font-medium ' + navBtnClass}
          >
            Ver guía completa de impuestos →
          </button>
        </Dialog>
      )}
    </ThemeCard>
  );
}
