import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import ErrorBoundary from '../components/ui/ErrorBoundary';
import { ROUTE_PATHS, ROUTES, pathFor, type RoutePath } from '../seo/routes';
import { calculateNet } from '../utils/taxCalculator';
import { choose, field, fill, setupBrowser, teardownBrowser } from './helpers';

beforeEach(() => setupBrowser());
afterEach(async () => {
  teardownBrowser();
  vi.restoreAllMocks();
});

const ENGLISH = ROUTE_PATHS.filter((path) => ROUTES[path].locale === 'en');

/** Uruguayan names kept in English, and the name of the other language */
const ALLOWED = /Fondo de Solidaridad|Caja Profesional|Español/g;
const SPANISH =
  /[áéíóúñ¿¡]|\b(el|la|los|las|de|del|con|sin|por|para|que|más|mes|año|hijos?|cónyuge|guía|simulador|acerca|tu|tus|sos|vos)\b/i;
/** "3.000" or "22,6" */
const SPANISH_NUMBER = /\d\.\d{3}\b|\d,\d{1,2}(?![\d,])/;

/** Every text a reader or a screen reader gets */
function texts(root: Element): string[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  while (walker.nextNode()) found.push(walker.currentNode.textContent!);
  for (const element of root.querySelectorAll('*')) {
    for (const name of ['aria-label', 'title', 'placeholder', 'alt', 'value']) {
      const value = element.getAttribute(name);
      if (value && !(name === 'value' && element.tagName === 'OPTION')) found.push(value);
    }
    const href = element.getAttribute('href') ?? '';
    if (href.includes('/issues/new')) found.push(decodeURIComponent(href.split('?')[1]));
  }
  return found;
}

function expectEnglish(root: Element = document.body) {
  const clean = texts(root).map((value) => value.replace(ALLOWED, ''));

  expect(clean.filter((value) => SPANISH.test(value) || SPANISH_NUMBER.test(value))).toEqual([]);
}

function open(path: RoutePath) {
  window.history.replaceState(null, '', path);
  return { user: userEvent.setup(), ...render(<App />) };
}

describe('English pages (S4)', () => {
  it.each(ENGLISH)('%s has no Spanish text', (path) => {
    open(path);

    expectEnglish();
  });

  it.each(['sas-sin-caja', 'sas-con-caja', 'unipersonal'])(
    'the simulator has no Spanish text with %s and every detail',
    async (regime) => {
      const { user } = open('/en');
      await choose(user, 'Regime', regime);
      await choose(user, 'Accountant', 'yes');
      await user.click(screen.getByText('More details'));
      await choose(user, 'E-invoicing', 'yes');
      if (regime === 'unipersonal') {
        await choose(user, 'University or tertiary degree', 'yes');
        await fill(user, 'Graduation year', '2010');
        await choose(user, 'Dependent children', '2');
      } else {
        await choose(user, 'Notary', 'yes');
        await choose(user, 'IRAE exemption', 'full');
      }
      expectEnglish();

      await choose(user, 'What you know', 'reverse');
      expectEnglish();
    },
  );

  it('has no Spanish text in validation errors', async () => {
    const { user } = open('/en');
    await choose(user, 'Accountant', 'yes');
    await user.click(screen.getByText('More details'));
    await choose(user, 'E-invoicing', 'yes');
    await choose(user, 'University or tertiary degree', 'yes');
    await fill(user, 'Graduation year', '1800');
    for (const label of ['Amount per month', 'BPC value, in pesos', /accountant cost/, /invoicing cost/]) {
      await fill(user, label, 'x');
    }
    await fill(user, '1 dollar = $', '0');

    expect(screen.getAllByRole('alert')).toHaveLength(6);
    expectEnglish();
    await user.click(screen.getByRole('radio', { name: '$ pesos' }));
    expectEnglish();
  });

  it('has no Spanish text in the outdated values and missing rate notices', async () => {
    vi.setSystemTime(new Date('2027-03-01T12:00:00'));
    vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
    open('/en');

    await screen.findByText(/Could not get the rate/);
    expectEnglish();
  });

  it('has no Spanish text in the error screen', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = (): never => {
      throw new Error('boom');
    };
    render(
      <ErrorBoundary locale="en">
        <Broken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Something went wrong');
    expectEnglish();
  });

  it('formats the result as en-US', async () => {
    const { user } = open('/en');
    await fill(user, '1 dollar = $', '40');
    const { netUyu } = calculateNet({
      incomeUsd: 3000,
      exchangeRate: 40,
      clientType: 'exterior',
      regime: 'unipersonal',
      useAccountant: false,
      useEscribana: false,
      useFacturacion: false,
      year: 2026,
    });
    const receipt = screen.getByRole('region', { name: 'Your monthly receipt' });

    expect(receipt.textContent).toContain(`You take homeUS$ ${Math.round(netUyu / 40).toLocaleString('en-US')}`);
    expect(receipt.textContent).toContain(`$ ${netUyu.toLocaleString('en-US')}`);
  });

  it.each(ROUTE_PATHS)('%s links to the same page in the other language', (path) => {
    open(path);
    const { page, locale } = ROUTES[path];
    const other = locale === 'es' ? 'en' : 'es';
    const link = screen.getByRole('link', { name: other === 'en' ? 'English' : 'Español' });

    expect(link.textContent).toBe(other.toUpperCase());
    expect(link.getAttribute('href')).toBe(pathFor(page, other));
    expect(link.getAttribute('hreflang')).toBe(other);
    expect(link.getAttribute('lang')).toBe(other);
    expect(document.documentElement.lang).toBe(locale === 'es' ? 'es-UY' : 'en');
  });
});

describe('stored amounts (S4)', () => {
  const store = (amount: string) => {
    localStorage.setItem('simulator-incomeUsd', JSON.stringify(amount));
    localStorage.setItem('simulator-useAccountant', 'true');
    localStorage.setItem('simulator-accountantCost', JSON.stringify(amount));
  };

  it.each([
    ['/en', '3.000', '3,000'],
    ['/en', '2,41', '2.41'],
    ['/en', '3000', '3000'],
    ['/en', '3.0000', '3.0000'],
    ['/', '3,000', '3.000'],
    ['/', '2.41', '2,41'],
    ['/', '3.000', '3.000'],
    ['/', '3,0000', '3,0000'],
  ] as const)('on %s shows a stored %s as %s', (path, stored, shown) => {
    store(stored);
    open(path);
    const english = path === '/en';

    expect(field(english ? 'Amount per month' : 'Monto por mes').value).toBe(shown);
    expect(field(english ? 'Monthly accountant cost, in pesos' : 'Costo mensual del contador, en pesos').value).toBe(
      shown,
    );
  });

  it('shows the defaults in the format of the page', async () => {
    const { user } = open('/en');
    await choose(user, 'Accountant', 'yes');

    expect(field('Amount per month').value).toBe('3,000');
    expect(field('Monthly accountant cost, in pesos').value).toBe('5,000');
  });

  it('leaves what is being typed as it is', async () => {
    const { user } = open('/en');
    await fill(user, 'Amount per month', '2,41');

    expect(field('Amount per month').value).toBe('2,41');
  });
});
