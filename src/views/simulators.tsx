import { useEffect, useRef, useState } from 'react';
import Inputs from '../components/simulator/Inputs';
import Results from '../components/simulator/Results';
import ReverseSim from '../components/simulator/ReverseSim';
import RegimeComparison from '../components/simulator/RegimeComparison';
import CurrencyToggle from '../components/ui/CurrencyToggle';
import ThemeCard from '../components/ui/ThemeCard';
import Dialog from '../components/ui/Dialog';
import { useDarkModeContext } from '../hooks/DarkModeContext';
import { buildRequest, useSimulationForm, type Mode, type SimulationRequest } from '../hooks/useSimulationForm';
import { TAX_YEAR } from '../data/taxParameters';
import { formatUyu } from '../utils/format';
import {
  calculateNet,
  reverseCalculate,
  compareRegimes,
  type TaxCalculationInput,
  type TaxCalculationResult,
  type ReverseCalculationResult,
} from '../utils/taxCalculator';

/** A result together with the input it was calculated from */
type Calculation = { input: Omit<TaxCalculationInput, 'incomeUsd'> } & (
  | { mode: 'normal'; incomeUsd: number; result: TaxCalculationResult }
  | { mode: 'reverse'; result: ReverseCalculationResult }
);

interface ComparisonModalProps {
  results: TaxCalculationResult[];
  onClose: () => void;
  bpc?: number;
}

function ComparisonModal({ results, onClose, bpc }: ComparisonModalProps) {
  const { darkMode } = useDarkModeContext();

  return (
    <Dialog
      label="Comparación de Regímenes"
      onClose={onClose}
      overlayClassName="bg-black/75 z-50"
      className={`max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'}`}
    >
      <div
        className={`sticky top-0 flex justify-between items-center p-6 border-b ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}
      >
        <div>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Comparación de Regímenes
          </h2>
          {bpc !== undefined && (
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>BPC: {formatUyu(bpc)}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className={`p-2 rounded-lg transition-colors ${
            darkMode
              ? 'hover:bg-gray-700 text-gray-300 hover:text-white'
              : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
          }`}
          aria-label="Cerrar comparación"
        >
          <svg aria-hidden="true" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="p-6">
        <RegimeComparison results={results} />
      </div>
    </Dialog>
  );
}

function runCalculation({ input, amountUsd }: SimulationRequest, mode: Mode): Calculation | null {
  if (!input) return null;
  return mode === 'normal'
    ? { mode, input, incomeUsd: amountUsd, result: calculateNet({ ...input, incomeUsd: amountUsd }) }
    : { mode, input, result: reverseCalculate({ ...input, targetNetUsd: amountUsd }) };
}

export default function Simulators() {
  const { darkMode } = useDarkModeContext();
  const form = useSimulationForm();
  const [mode, setMode] = useState<Mode>('normal');
  const [attempted, setAttempted] = useState(false);
  // What the person had entered on Calcular; null while there is no result
  const [submitted, setSubmitted] = useState<{ signature: string } | null>(null);
  const [comparing, setComparing] = useState(false);

  const resultRef = useRef<HTMLDivElement>(null);

  // The button is below the result on wide screens and above it on phones: bring the net into view
  useEffect(() => {
    if (!submitted) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView?.({ block: 'start' });
  }, [submitted]);

  const currentYear = new Date().getFullYear();
  const request = buildRequest(form, mode, currentYear);
  const signature = JSON.stringify([
    mode,
    { ...request.input, exchangeRate: form.rate.edited ? form.rate.value : null },
    mode === 'normal' ? form.income.value : form.target.value,
  ]);

  // Any change made by the person drops the result. A fetched rate that arrives late only updates it.
  if (submitted && submitted.signature !== signature) {
    setSubmitted(null);
    setComparing(false);
  }
  const calculation = submitted?.signature === signature ? runCalculation(request, mode) : null;

  const handleSubmit = () => {
    setAttempted(true);
    if (request.input) setSubmitted({ signature });
  };

  const selectMode = (next: Mode) => {
    setMode(next);
    setAttempted(false);
    setSubmitted(null);
    setComparing(false);
  };

  const handleClear = () => {
    form.clear();
    setAttempted(false);
    setSubmitted(null);
  };

  const formProps = {
    form,
    errors: attempted ? request.errors : {},
    onSubmit: handleSubmit,
    onClear: handleClear,
  };

  const modeClass = (value: Mode, activeClass: string) =>
    `px-6 py-2 rounded-md font-medium transition-colors ${
      mode === value ? activeClass : darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-800'
    }`;

  return (
    <>
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold mb-2">Simulador de Ingresos</h1>
        <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
          Calculá tu ingreso neto como contractor IT en Uruguay
        </p>
        {currentYear > TAX_YEAR && (
          <p className={`text-sm mt-2 ${darkMode ? 'text-yellow-300' : 'text-yellow-700'}`}>
            Los valores usados son de {TAX_YEAR} (BPC, BFC, CPE y tasas). Confirmá los vigentes antes de decidir.
          </p>
        )}
      </div>

      <div className="flex justify-center mb-6">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <CurrencyToggle currency={form.currency.value} onSelect={form.currency.set} />
          <div className={`${darkMode ? 'bg-primary-800' : 'bg-white'} rounded-lg p-1 shadow-md flex`}>
            <button
              type="button"
              aria-pressed={mode === 'normal'}
              onClick={() => selectMode('normal')}
              className={modeClass('normal', 'bg-primary-600 text-white')}
            >
              Simulación Normal
            </button>
            <button
              type="button"
              aria-pressed={mode === 'reverse'}
              onClick={() => selectMode('reverse')}
              className={modeClass('reverse', 'bg-accent text-primary-800')}
            >
              Simulación Inversa
            </button>
          </div>
        </div>
      </div>

      <div className={`grid md:grid-cols-2 gap-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        <div>{mode === 'normal' ? <Inputs {...formProps} /> : <ReverseSim {...formProps} />}</div>

        <div ref={resultRef} tabIndex={-1} role="region" aria-label="Resultado" className="scroll-mt-20 outline-none">
          {calculation ? (
            <Results
              grossIncomeUyu={calculation.result.incomeUyu}
              grossIncomeUsd={calculation.mode === 'reverse' ? calculation.result.requiredGrossUsd : undefined}
              netIncomeUyu={calculation.result.netUyu}
              netIncomeUsd={calculation.result.netUsd}
              taxData={calculation.result}
              exchangeRate={calculation.input.exchangeRate}
              regime={calculation.input.regime}
              mode={calculation.mode}
              onCompare={calculation.mode === 'normal' ? () => setComparing(true) : undefined}
              bpc={calculation.input.bpc}
              currency={form.currency.value}
            />
          ) : (
            <ThemeCard className="text-center">
              <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                Ingresá los datos y presioná &quot;Calcular&quot; para ver los resultados
              </p>
            </ThemeCard>
          )}

          {comparing && calculation?.mode === 'normal' && (
            <ComparisonModal
              results={compareRegimes({ ...calculation.input, incomeUsd: calculation.incomeUsd })}
              onClose={() => setComparing(false)}
              bpc={calculation.input.bpc}
            />
          )}
        </div>
      </div>
    </>
  );
}
