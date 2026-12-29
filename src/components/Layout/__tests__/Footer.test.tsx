import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Footer from '../Footer';

const NEW_TAB = '(se abre en otra pestaña)';
const DONATE = /Invitame un café/;
const link = (name: RegExp) => screen.getByRole('link', { name });

beforeEach(() => vi.stubEnv('VITE_DONATION_URL', '  https://mp.example.com/donate  '));
afterEach(() => vi.unstubAllEnvs());

describe('Footer', () => {
  it('links the donation to the trimmed variable', () => {
    render(<Footer />);

    expect(link(DONATE).getAttribute('href')).toBe('https://mp.example.com/donate');
  });

  it.each([undefined, '', '   '])('hides only the donation link when the variable is %j', (value) => {
    vi.stubEnv('VITE_DONATION_URL', value);
    render(<Footer />);

    expect(screen.queryByRole('link', { name: DONATE })).toBeNull();
    expect(link(/Avisar de un error/)).toBeTruthy();
    expect(screen.getByRole('heading', { name: '¡Suerte con esa factura!' })).toBeTruthy();
    expect(screen.getByText(/Tus datos quedan solo en tu navegador: no los vemos ni los guardamos\./)).toBeTruthy();
  });

  it('opens a prefilled GitHub issue from the error link', () => {
    render(<Footer />);
    const url = new URL(link(/Avisar de un error/).getAttribute('href')!);

    expect(url.origin + url.pathname).toBe('https://github.com/fcireza/simulator-contract-uy/issues/new');
    expect(url.searchParams.get('title')).toBe('Error: ');
    const body = url.searchParams.get('body')!;
    expect(body).toContain('Este aviso es público: no pongas datos personales.');
    expect(body.split('\n').filter((line) => line.startsWith('## '))).toEqual([
      '## Qué pasó',
      '## Qué esperabas',
      '## Datos para repetirlo',
      '## Fuente oficial, si es un error de cálculo',
      '## Navegador y dispositivo',
    ]);
  });

  it.each([
    [DONATE, 'https://mp.example.com/donate'],
    [/Avisar de un error/, 'https://github.com/fcireza/simulator-contract-uy/issues/new'],
    [/@fcireza/, 'https://fcireza.vercel.app'],
    [/Código en GitHub/, 'https://github.com/fcireza/simulator-contract-uy'],
    [/LinkedIn/, 'https://linkedin.com/in/federico-cireza/'],
  ])('opens %s in a new tab and says so', (name, href) => {
    render(<Footer />);
    const external = link(name);

    expect(external.getAttribute('href')!.split('?')[0]).toBe(href);
    expect(external.getAttribute('target')).toBe('_blank');
    expect(external.getAttribute('rel')).toBe('noopener noreferrer');
    expect(external.textContent).toContain(NEW_TAB);
  });

  it('reaches the about page without reloading', () => {
    window.history.replaceState(null, '', '/');
    window.scrollTo = vi.fn();
    render(<Footer />);
    const about = link(/^Acerca/);

    expect(about.getAttribute('href')).toBe('/acerca');
    expect(fireEvent.click(about)).toBe(false);
    expect(window.location.pathname).toBe('/acerca');
  });
});
