import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';

const navbar = () => within(screen.getByRole('navigation'));
const navLink = (name: string) => navbar().getByRole('link', { name });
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

    const notPrevented = fireEvent.click(navLink('Guía Contractor'));

    expect(notPrevented).toBe(false);
    expect(window.location.pathname).toBe('/guia');
    expect(heading()).toBe('Guía del Contractor IT');
    expect(navLink('Guía Contractor').getAttribute('aria-current')).toBe('page');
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

      const notPrevented = fireEvent.click(navLink('Acerca'), init);

      expect(notPrevented).toBe(true);
      expect(window.location.pathname).toBe('/');
      expect(heading()).toBe('Simulador de Ingresos');
    },
  );

  it('follows Back and Forward', async () => {
    render(<App />);
    fireEvent.click(navLink('Acerca'));

    act(() => window.history.back());
    await waitFor(() => expect(heading()).toBe('Simulador de Ingresos'));
    expect(document.title).toContain('Simulador');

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

    expect(heading()).toBe('Simulador de Ingresos');
    expect(navLink('Simulador').getAttribute('aria-current')).toBe('page');
  });

  it('links the logo and the footer to real URLs', () => {
    render(<App />);
    const footer = within(screen.getByRole('contentinfo'));

    expect(footer.getByRole('link', { name: 'Guía Contractor' }).getAttribute('href')).toBe('/guia');
    expect(footer.getByRole('link', { name: 'Acerca' }).getAttribute('href')).toBe('/acerca');
    expect(footer.getByRole('link', { name: /Contract Simulator/ }).getAttribute('href')).toBe('/');
    expect(footer.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toBe(
      'https://github.com/fcireza/simulator-contract-uy',
    );
  });

  it('opens the guide from the results info dialog', () => {
    const { container } = render(<App />);
    fireEvent.change(container.querySelector('form input[type="text"]')!, { target: { value: '5000' } });
    fireEvent.submit(container.querySelector('form')!);
    const guideButtons = () => screen.getAllByRole('button', { name: /Ver guía completa/ });
    fireEvent.click(guideButtons()[0]);

    // The dialog adds a second button with the same text.
    fireEvent.click(guideButtons()[1]);

    expect(window.location.pathname).toBe('/guia');
    expect(heading()).toBe('Guía del Contractor IT');
  });
});

describe('accessibility', () => {
  it('reports the state of the dark mode and menu toggles', () => {
    render(<App />);
    const dark = navbar().getByRole('button', { name: 'Modo oscuro' });
    const menu = navbar().getByRole('button', { name: 'Menú' });

    expect(dark.getAttribute('aria-pressed')).toBe('true');
    fireEvent.click(dark);
    expect(dark.getAttribute('aria-pressed')).toBe('false');

    expect(menu.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(menu);
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(menu.getAttribute('aria-controls')!)).not.toBeNull();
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
