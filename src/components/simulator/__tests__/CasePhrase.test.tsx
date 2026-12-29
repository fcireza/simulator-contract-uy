import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEffect, useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CasePhrase from '../CasePhrase';
import { buildRequest, useSimulationForm, type Mode } from '../../../hooks/useSimulationForm';
import { field, setupBrowser, teardownBrowser } from '../../../__tests__/helpers';

const onRequest = vi.fn<(request: ReturnType<typeof buildRequest>) => void>();
const lastRequest = () => onRequest.mock.lastCall![0];

function Harness() {
  const form = useSimulationForm();
  const [mode, setMode] = useState<Mode>('normal');
  const request = buildRequest(form, mode, 2026);
  useEffect(() => onRequest(request));
  return <CasePhrase form={form} mode={mode} onModeChange={setMode} errors={request.errors} />;
}

const setup = () => {
  render(<Harness />);
  return userEvent.setup();
};

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

describe('CasePhrase', () => {
  it('builds the simulation from the words chosen', async () => {
    const user = setup();
    await user.clear(field('Monto por mes'));
    await user.type(field('Monto por mes'), '5.000');
    await user.selectOptions(field('Régimen'), 'una SAS sin Caja');
    await user.selectOptions(field('Hijos a cargo'), 'con 2 hijos');
    await user.selectOptions(field('Cónyuge'), 'con cónyuge a cargo');
    await user.selectOptions(field('Contador'), 'Pago');
    await user.clear(field('Costo mensual del contador, en pesos'));
    await user.type(field('Costo mensual del contador, en pesos'), '6.000');
    await user.selectOptions(field('Hijos con discapacidad a cargo'), 'Tengo 1');

    expect(lastRequest().amountUsd).toBe(5000);
    expect(lastRequest().input).toMatchObject({
      regime: 'sas-sin-caja',
      useAccountant: true,
      accountantCost: 6000,
      family: { childrenCount: 2, disabledChildrenCount: 1, hasSpouse: true },
    });
  });

  it('leaves out what does not apply to a SAS con Caja', async () => {
    const user = setup();
    await user.selectOptions(field('Régimen'), 'una SAS con Caja');

    for (const name of ['Hijos a cargo', 'Cónyuge', 'Hijos con discapacidad a cargo', 'Otra cobertura de FONASA']) {
      expect(screen.queryByLabelText(name)).toBeNull();
    }
    expect(screen.queryByLabelText('Título universitario o terciario')).toBeNull();
  });

  it('says a family larger than the usual options', () => {
    localStorage.setItem('simulator-family', JSON.stringify({ childrenCount: 12 }));
    setup();

    expect(field('Hijos a cargo').selectedOptions[0].textContent).toBe('con 12 hijos');
  });
});
