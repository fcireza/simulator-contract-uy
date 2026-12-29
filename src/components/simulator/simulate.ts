import type { Mode, SimulationRequest } from '../../hooks/useSimulationForm';
import { calculateNet, reverseCalculate } from '../../utils/taxCalculator';

export const LEAD_LABEL: Record<Mode, string> = { normal: 'Te quedan', reverse: 'Tenés que facturar' };

/** The engine result of a valid request, and its big number: the net, or the billing needed */
export function simulate({ input, amountUsd }: SimulationRequest, mode: Mode) {
  if (!input) return null;
  const result =
    mode === 'normal'
      ? calculateNet({ ...input, incomeUsd: amountUsd })
      : reverseCalculate({ ...input, targetNetUsd: amountUsd });
  return { result, rate: input.exchangeRate, leadUyu: mode === 'normal' ? result.netUyu : result.incomeUyu };
}
