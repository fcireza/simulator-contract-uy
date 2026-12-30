import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';
import RegimeSummary from '../components/simulator/RegimeSummary';
import { AUTHOR, GUIDE_UPDATED } from '../seo/routes';
import { renderApp, setupBrowser, teardownBrowser } from './helpers';

beforeEach(() => setupBrowser());
afterEach(teardownBrowser);

const openGuide = (hash = '') => {
  window.history.replaceState(null, '', `/guia${hash}`);
  return renderApp();
};
const main = () => within(screen.getByRole('main'));
const panel = (id: string) => document.getElementById(`guide-${id}`)!;
const toggle = (id: string) => document.querySelector(`[aria-controls="guide-${id}"]`)!;
const expectOpen = (id: string) => {
  expect(panel(id).hidden).toBe(false);
  expect(toggle(id).getAttribute('aria-expanded')).toBe('true');
  expect(document.querySelectorAll('main [aria-expanded="true"]')).toHaveLength(1);
};
const scrolled = () => vi.mocked(Element.prototype.scrollIntoView).mock.contexts.slice(-1)[0];

const IDS = [
  'unipersonal',
  'sas-con-caja',
  'sas-sin-caja',
  'bps',
  'fonasa',
  'irpf',
  'irae',
  'iva',
  'family',
  'fondo-solidaridad',
  'bpc',
  'simulacion',
  'reverse',
  'compare',
];

describe('guide headings (S2)', () => {
  it('puts every toggle inside an h3', async () => {
    await openGuide();
    const toggles = [...document.querySelectorAll('main button[aria-expanded]')];

    expect(toggles).toHaveLength(IDS.length + 1);
    expect(toggles.filter((button) => button.parentElement!.tagName !== 'H3')).toEqual([]);
  });

  it('names the regimes and the taxes in the section headings', async () => {
    await openGuide();
    const headings = main()
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent);

    expect(headings).toContain('Unipersonal o SAS: diferencias');
    expect(headings).toContain('Cuánto IRPF, BPS y FONASA paga un contractor');
    expect(headings).not.toContain('Estructuras Detalladas');
    expect(headings).not.toContain('Impuestos');
  });

  it('never skips a heading level', async () => {
    await openGuide();
    const levels = [...document.querySelectorAll('main :is(h1,h2,h3,h4,h5,h6)')].map((h) => Number(h.tagName[1]));

    expect(levels.filter((level, i) => level > (levels[i - 1] ?? 0) + 1)).toEqual([]);
  });
});

const BPS_FONASA =
  'https://www.bps.gub.uy/bps/file/24270/1/tributacion-y-recaudacion-de-contribuciones-especiales-de-seguridad-social.pdf';
const DGI_IRPF =
  'https://www.gub.uy/direccion-general-impositiva/politicas-y-gestion/simulador-irpf-bimestral-dependiente-2026-0';

describe('guide sources (S3)', () => {
  it.each([
    ['intro-card', ['https://www.bps.gub.uy/10305/aporte-jubilatorio.html']],
    ['bps', ['https://www.bps.gub.uy/6665/industria-y-comercio.html']],
    ['fonasa', [BPS_FONASA]],
    ['irpf', [DGI_IRPF]],
    ['irae', ['https://www.impo.com.uy/bases/todgi-2023/4-2024', 'https://www.impo.com.uy/bases/todgi-2023/7-2024']],
    ['iva', ['https://www.impo.com.uy/bases/todgi-2023/10-2024', 'https://www.impo.com.uy/bases/decretos/220-1998/34']],
    ['family', [BPS_FONASA, DGI_IRPF]],
    ['fondo-solidaridad', ['https://www.impo.com.uy/bases/leyes/16524-1994/3']],
    ['bpc', ['https://www.bps.gub.uy/bps/valores.jsp?contentid=5478']],
  ])('links the official source of %s in a new tab', async (id, urls) => {
    await openGuide();
    const links = [...panel(id).querySelectorAll('a')];

    expect(links.map((a) => a.getAttribute('href'))).toEqual(urls);
    for (const link of links) {
      expect(link.getAttribute('target')).toBe('_blank');
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
      expect(link.textContent).toMatch(/^(BPS|DGI|IMPO) - .+ \(se abre en otra pestaña\)$/);
    }
  });

  it.each(['simulacion', 'reverse', 'compare'])('links %s to the simulator instead of a source', async (id) => {
    await openGuide();
    const links = [...panel(id).querySelectorAll('a')];

    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/']);
    expect(panel(id).textContent).not.toContain('Fuente');
    fireEvent.click(links[0]);
    expect(window.location.pathname).toBe('/');
  });
});

describe('trust (S4)', () => {
  it('shows the author, the update date, the values year and a link to the simulator', async () => {
    await openGuide();

    const author = main().getByRole('link', { name: new RegExp(AUTHOR.name) });
    expect(author.getAttribute('href')).toBe(AUTHOR.url);
    const time = document.querySelector('main time')!;
    expect(time.getAttribute('datetime')).toBe(GUIDE_UPDATED);
    expect(time.textContent).toBe('30 de diciembre de 2026');
    expect(time.closest('p')!.textContent).toContain('valores de 2026');
    expect(main().getByRole('link', { name: 'Ir al simulador' }).getAttribute('href')).toBe('/');
    expect(author.closest('[hidden]')).toBeNull();
  });

  it('names the author in the about page', async () => {
    window.history.replaceState(null, '', '/acerca');
    await renderApp();

    expect(
      main()
        .getByRole('link', { name: new RegExp(AUTHOR.name) })
        .getAttribute('href'),
    ).toBe(AUTHOR.url);
  });
});

describe('family section (S5)', () => {
  it('describes where the family is chosen today', async () => {
    await openGuide();
    const content = panel('family').textContent;

    expect(content).not.toMatch(/Situación Familiar|Cónyuge a cargo"|Hijos a cargo"|tildá/);
    expect(content).toContain('en la frase principal');
    expect(content).toContain('"con cónyuge a cargo"');
    expect(content).toMatch(/hijos con discapacidad y la cobertura FONASA por otro trabajo.*"Más detalles"/);
  });
});

describe('anchors (S6)', () => {
  it.each(IDS)('opens and shows #%s on load', async (id) => {
    await openGuide(`#${id}`);

    expectOpen(id);
    expect(scrolled()).toBe(document.getElementById(id));
    expect(document.getElementById(id)!.closest('[hidden]')).toBeNull();
  });

  it('opens another section on hashchange, and again after it was closed', async () => {
    await openGuide('#irpf');

    act(() => {
      window.history.replaceState(null, '', '/guia#iva');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
    expectOpen('iva');
    expect(scrolled()).toBe(document.getElementById('iva'));

    fireEvent.click(toggle('iva'));
    expect(panel('iva').hidden).toBe(true);
    act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
    expectOpen('iva');
  });

  it('follows Back and Forward between sections', async () => {
    await openGuide('#irpf');
    act(() => window.history.pushState(null, '', '/guia#iva'));

    act(() => window.history.back());
    await waitFor(() => expect(window.location.hash).toBe('#irpf'));
    act(() => window.history.forward());
    await waitFor(() => expectOpen('iva'));
    act(() => window.history.back());
    await waitFor(() => expectOpen('irpf'));
  });

  it.each(['#nada', '#intro-card', '#guide-irpf'])('changes nothing with the unknown hash %s', async (hash) => {
    await openGuide(hash);

    expectOpen('intro-card');
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    fireEvent.click(toggle('bps'));
    act(() => void window.dispatchEvent(new HashChangeEvent('hashchange')));
    expectOpen('bps');
  });

  it('opens the card from a home link', () => {
    const summary = render(<RegimeSummary />);
    render(<App />);

    fireEvent.click(summary.container.querySelector('a[href="/guia#irpf"]')!);

    expect(window.location.pathname + window.location.hash).toBe('/guia#irpf');
    expectOpen('irpf');
    expect(scrolled()).toBe(document.getElementById('irpf'));
  });
});

describe('home summary (S7)', () => {
  it('explains the three regimes and links their guide cards and taxes', () => {
    render(<RegimeSummary />);

    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Unipersonal',
      'SAS sin Caja',
      'SAS con Caja',
    ]);
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(
      ['unipersonal', 'sas-sin-caja', 'sas-con-caja', 'irpf', 'irae', 'bps', 'fonasa', 'iva', 'fondo-solidaridad'].map(
        (id) => `/guia#${id}`,
      ),
    );
    for (const figure of ['70%', '25%', '7%', '22%']) expect(document.body.textContent).toContain(figure);
  });
});
