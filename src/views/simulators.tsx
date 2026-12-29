import { useEffect, useRef, useState } from 'react';
import CasePhrase from '../components/simulator/CasePhrase';
import OtherPaths from '../components/simulator/OtherPaths';
import RegimeSummary from '../components/simulator/RegimeSummary';
import Receipt from '../components/simulator/Receipt';
import { LEAD_LABEL, simulate } from '../components/simulator/simulate';
import { useHydrating } from '../hooks/useHydrating';
import { buildRequest, useSimulationForm, type Mode } from '../hooks/useSimulationForm';
import { TAX_YEAR } from '../data/taxParameters';
import { formatMoney } from '../utils/format';

const ANNOUNCEMENT_DELAY_MS = 800;

/** The message once it has stopped changing, so that it is not read on every keystroke */
function useSettled(message: string) {
  const [settled, setSettled] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setSettled(message), ANNOUNCEMENT_DELAY_MS);
    return () => clearTimeout(timer);
  }, [message]);
  return settled === message ? settled : '';
}

export default function Simulators() {
  const form = useSimulationForm();
  const [mode, setMode] = useState<Mode>('normal');
  const receiptRef = useRef<HTMLElement>(null);

  const currentYear = useHydrating() ? TAX_YEAR : new Date().getFullYear();
  const request = buildRequest(form, mode, currentYear);
  const simulation = simulate(request, mode);
  const currency = form.currency.value;

  let announcement = '';
  if (simulation) {
    const { leadUyu, rate } = simulation;
    const lead = Math.round(currency === 'USD' ? leadUyu / rate : leadUyu);
    announcement = `${LEAD_LABEL[mode]} ${formatMoney(lead, currency)} por mes`;
  }
  const announced = useSettled(announcement);

  const showReceipt = () => {
    receiptRef.current?.focus({ preventScroll: true });
    receiptRef.current?.scrollIntoView?.({ block: 'start' });
  };

  return (
    <>
      <h1 className="sr-only">Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay</h1>
      <CasePhrase form={form} mode={mode} onModeChange={setMode} errors={request.errors} />

      {currentYear > TAX_YEAR && (
        <p className="mx-auto mb-4 max-w-[62ch] text-center text-sm font-semibold text-down">
          Los valores usados son de {TAX_YEAR} (BPC, BFC, CPE y tasas). Confirmá los vigentes antes de decidir.
        </p>
      )}

      {simulation && (
        <Receipt
          ref={receiptRef}
          result={simulation.result}
          mode={mode}
          regime={form.regime.value}
          currency={currency}
          rate={simulation.rate}
        />
      )}

      <p className="mt-2 text-center">
        <button
          type="button"
          onClick={() => {
            form.clear();
            setMode('normal');
          }}
          className="min-h-11 cursor-pointer text-[15px] text-muted underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-ink"
        >
          Empezar de nuevo
        </button>
      </p>

      {simulation && (
        <OtherPaths
          form={form}
          mode={mode}
          currentYear={currentYear}
          currency={currency}
          rate={simulation.rate}
          leadUyu={simulation.leadUyu}
          onApply={showReceipt}
        />
      )}

      <RegimeSummary />

      <p role="status" className="sr-only">
        {announced}
      </p>
    </>
  );
}
