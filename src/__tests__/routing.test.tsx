import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';

const navbar = () => within(screen.getByRole('navigation'));
const navLink = (name: string) => navbar().getByRole('link', { name });
const footer = () => within(screen.getByRole('contentinfo'));
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, '', '/');
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal('fetch', () => new Promise(() => {}));
  window.scrollTo = vi.fn();
});

afterEach(() => vi.unstubAllGlobals());

describe('routing', () => {
  it('navigates client-side on a plain left click', () => {
    render(<App />);

    const notPrevented = fireEvent.click(navLink('Guía'));

    expect(notPrevented).toBe(false);
    expect(window.location.pathname).toBe('/guia');
    expect(heading()).toBe('Guía para contractors IT en Uruguay');
    expect(navLink('Guía').getAttribute('aria-current')).toBe('page');
    expect(navLink('Simulador').hasAttribute('aria-current')).toBe(false);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(document.title).toContain('Guía');
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://simulator-contract-uy.vercel.app/guia',
    );
    expect(document.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])(
    'leaves a modified click %o to the browser',
    (init) => {
      render(<App />);

      const notPrevented = fireEvent.click(navLink('Guía'), init);

      expect(notPrevented).toBe(true);
      expect(window.location.pathname).toBe('/');
      expect(heading()).toBe('Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay');
    },
  );

  it('follows Back and Forward', async () => {
    render(<App />);
    fireEvent.click(footer().getByRole('link', { name: 'Acerca' }));

    act(() => window.history.back());
    await waitFor(() =>
      expect(heading()).toBe('Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay'),
    );
    expect(document.title).toBe('Calculadora de ingreso neto para contractors IT en Uruguay');

    act(() => window.history.forward());
    await waitFor(() => expect(heading()).toBe('Acerca del Simulador'));
  });

  it('renders the route of the current URL on load', () => {
    window.history.replaceState(null, '', '/acerca');

    render(<App />);

    expect(heading()).toBe('Acerca del Simulador');
  });

  it('shows the simulator for an unknown path', () => {
    window.history.replaceState(null, '', '/no-existe');

    render(<App />);

    expect(heading()).toBe('Contanos tu caso y mirá cuánto te queda como contractor IT en Uruguay');
    expect(navLink('Simulador').getAttribute('aria-current')).toBe('page');
  });

  it('keeps a link without hash as a plain path, also from a hash URL', () => {
    window.history.replaceState(null, '', '/guia#irpf');
    Element.prototype.scrollIntoView = vi.fn();
    render(<App />);
    const length = window.history.length;

    expect(navLink('Guía').getAttribute('href')).toBe('/guia');
    fireEvent.click(navLink('Guía'));

    expect(window.history.length).toBe(length);
    expect(window.location.hash).toBe('#irpf');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    fireEvent.click(navLink('Simulador'));
    expect(window.location.pathname + window.location.hash).toBe('/');
  });

  it('links the logo and the footer to real URLs', () => {
    render(<App />);
    const header = within(screen.getByRole('banner'));

    expect(header.getByRole('link', { name: /Contract Simulator/ }).getAttribute('href')).toBe('/');
    expect(footer().getByRole('link', { name: 'Acerca' }).getAttribute('href')).toBe('/acerca');
  });
});

describe('accessibility', () => {
  it('switches mode with a button named after the mode it goes to', () => {
    const { container } = render(<App />);
    const root = container.firstElementChild!;
    const toLight = screen.getByRole('button', { name: 'Cambiar a modo claro' });
    expect(root.classList.contains('dark')).toBe(true);

    fireEvent.click(toLight);

    expect(root.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar a modo oscuro' }));
    expect(root.classList.contains('dark')).toBe(true);
  });

  it('toggles a guide section without unmounting its content', () => {
    window.history.replaceState(null, '', '/guia');
    render(<App />);
    const button = screen.getByRole('button', { name: 'Unipersonal' });
    const panel = document.getElementById(button.getAttribute('aria-controls')!)!;

    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(panel.hidden).toBe(true);
    fireEvent.click(button);
    expect(button.getAttribute('aria-expanded')).toBe('true');
    expect(panel.hidden).toBe(false);
  });
});
