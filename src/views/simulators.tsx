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

const TEXT = {
  es: {
    h1: 'Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay',
    perMonth: 'por mes',
    outdated: `Los valores usados son de ${TAX_YEAR} (BPC, BFC, CPE y tasas). Confirmá los vigentes antes de decidir.`,
    clear: 'Empezar de nuevo',
  },
  en: {
    h1: 'Tell us your case and see what you keep as an IT contractor in Uruguay',
    perMonth: 'a month',
    outdated: `The values used are from ${TAX_YEAR} (BPC, BFC, CPE and rates). Check the current ones before deciding.`,
    clear: 'Start over',
  },
};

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
  const { locale } = form;
  const text = TEXT[locale];

  let announcement = '';
  if (simulation) {
    const { leadUyu, rate } = simulation;
    const lead = Math.round(currency === 'USD' ? leadUyu / rate : leadUyu);
    announcement = `${LEAD_LABEL[locale][mode]} ${formatMoney(lead, currency, locale)} ${text.perMonth}`;
  }
  const announced = useSettled(announcement);

  const showReceipt = () => {
    receiptRef.current?.focus({ preventScroll: true });
    receiptRef.current?.scrollIntoView?.({ block: 'start' });
  };

  return (
    <>
      <h1 className="sr-only">{text.h1}</h1>
      <CasePhrase form={form} mode={mode} onModeChange={setMode} errors={request.errors} />

      {currentYear > TAX_YEAR && (
        <p className="mx-auto mb-4 max-w-[62ch] text-center text-sm font-semibold text-down">{text.outdated}</p>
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
          {text.clear}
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
