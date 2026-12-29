import { useState } from 'react';
import usePersistedState, { clearAllPersisted } from './usePersistedState';
import { useExchangeRate } from './useExchangeRate';
import { parseNumber, parseRate } from '../utils/parseNumber';
import { formatRate } from '../utils/format';
import {
  BFC_CATEGORIES,
  CAJA_NOTIONAL_SALARIES,
  DEFAULT_CAJA_CATEGORY,
  UNIPERSONAL_MIN_BFC,
} from '../data/taxParameters';
import type {
  CareerDuration,
  FamilySituation,
  IraeExemption,
  TaxCalculationInput,
  TaxRegime,
} from '../utils/taxCalculator';

export type Mode = 'normal' | 'reverse';
export type Currency = 'USD' | 'UYU';

export const DEFAULT_EXCHANGE_RATE = 39.5;
const FIRST_GRADUATION_YEAR = 1950;
export const MAX_CHILDREN = 20;
const MAX_AMOUNT = 1e12;

/** An amount as typed, with the currency it was typed in */
export interface Amount {
  text: string;
  currency: Currency;
}

/** Counts and year are numbers, or the text being typed */
export interface FamilyForm {
  hasSpouse: boolean;
  childrenCount: number | string;
  disabledChildrenCount: number | string;
  graduationYear: number | string;
  careerDuration: CareerDuration;
}

const DEFAULT_FAMILY_FORM: FamilyForm = {
  hasSpouse: false,
  childrenCount: 0,
  disabledChildrenCount: 0,
  graduationYear: 0,
  careerDuration: 'fourPlus',
};

export interface Field<T> {
  value: T;
  set: (value: T) => void;
  reset: () => void;
}

const oneOf =
  <T>(...options: readonly T[]) =>
  (stored: unknown) =>
    options.includes(stored as T) ? (stored as T) : undefined;
const readText = (stored: unknown) => (typeof stored === 'string' ? stored : undefined);
const readFlag = (stored: unknown) => (typeof stored === 'boolean' ? stored : undefined);
const readCurrency = oneOf<Currency>('USD', 'UYU');

function readFamily(stored: unknown): FamilyForm | undefined {
  if (typeof stored !== 'object' || stored === null || Array.isArray(stored)) return undefined;
  const family = { ...DEFAULT_FAMILY_FORM, ...stored } as FamilyForm;
  const isCount = (value: unknown) => typeof value === 'number' || typeof value === 'string';
  const valid =
    typeof family.hasSpouse === 'boolean' &&
    [family.childrenCount, family.disabledChildrenCount, family.graduationYear].every(isCount) &&
    oneOf<CareerDuration>('under4', 'fourPlus', 'udelar5plus')(family.careerDuration) !== undefined;
  return valid ? family : undefined;
}

function useField<T>(storageKey: string, initial: T, read: (stored: unknown) => T | undefined): Field<T> {
  const [value, set] = usePersistedState<T>(storageKey, initial, read);
  return { value, set, reset: () => set(initial) };
}

function useAmountField(textKey: string, currencyKey: string, initial: string): Field<Amount> {
  const text = useField(textKey, initial, readText);
  const currency = useField<Currency>(currencyKey, 'USD', readCurrency);
  return {
    value: { text: text.value, currency: currency.value },
    set: (amount) => {
      text.set(amount.text);
      currency.set(amount.currency);
    },
    reset: () => {
      text.reset();
      currency.reset();
    },
  };
}

/** The one owner of the simulation state shared by the normal and reverse modes */
export function useSimulationForm() {
  const fetched = useExchangeRate(DEFAULT_EXCHANGE_RATE);
  // Null until the user edits the rate, so that it follows the fetched one
  const [editedRate, setEditedRate] = useState<string | null>(null);

  const fields = {
    currency: useField<Currency>('simulator-currency', 'USD', readCurrency),
    income: useAmountField('simulator-incomeUsd', 'simulator-incomeCurrency', '3.000'),
    target: useAmountField('simulator-targetNetUsd', 'simulator-targetCurrency', '2.000'),
    regime: useField<TaxRegime>(
      'simulator-regime',
      'unipersonal',
      oneOf<TaxRegime>('unipersonal', 'sas-con-caja', 'sas-sin-caja'),
    ),
    bpc: useField('simulator-bpc', '', readText),
    clientType: useField<'local' | 'exterior'>('simulator-clientType', 'exterior', oneOf('local', 'exterior')),
    bpsCategory: useField<number>('simulator-bpsCategory', UNIPERSONAL_MIN_BFC, oneOf<number>(...BFC_CATEGORIES)),
    cajaCategory: useField<number>(
      'simulator-cajaCategory',
      DEFAULT_CAJA_CATEGORY,
      oneOf(...CAJA_NOTIONAL_SALARIES.map((_, index) => index + 1)),
    ),
    otherFonasa: useField('simulator-otherFonasa', false, readFlag),
    family: useField('simulator-family', DEFAULT_FAMILY_FORM, readFamily),
    iraeExemption: useField<IraeExemption>('simulator-iraeExemption', 'none', oneOf<IraeExemption>('none', 'full')),
    useAccountant: useField('simulator-useAccountant', false, readFlag),
    useEscribana: useField('simulator-useEscribana', false, readFlag),
    useFacturacion: useField('simulator-useFacturacion', false, readFlag),
    accountantCost: useField('simulator-accountantCost', '5.000', readText),
    escribanaCost: useField('simulator-escribanaCost', '8.000', readText),
    facturacionCost: useField('simulator-facturacionCost', '3.000', readText),
  };

  return {
    ...fields,
    rate: {
      value: editedRate ?? formatRate(fetched.rate),
      set: setEditedRate,
      /** The fetched rate, or the default one when it could not be fetched */
      today: formatRate(fetched.rate),
      restore: () => setEditedRate(null),
      edited: editedRate !== null,
      loading: fetched.loading,
      error: fetched.error,
    },
    clear: () => {
      clearAllPersisted();
      setEditedRate(null);
      Object.values(fields).forEach((field) => field.reset());
    },
  };
}

export type SimulationForm = ReturnType<typeof useSimulationForm>;

export type FieldName =
  | 'amount'
  | 'rate'
  | 'bpc'
  | 'accountantCost'
  | 'escribanaCost'
  | 'facturacionCost'
  | 'childrenCount'
  | 'disabledChildrenCount'
  | 'graduationYear';

export type FormErrors = Partial<Record<FieldName, string>>;

type CommonInput = Omit<TaxCalculationInput, 'incomeUsd'>;

export type SimulationRequest =
  | { errors: FormErrors; input?: undefined; amountUsd?: undefined }
  | { errors: FormErrors; input: CommonInput; amountUsd: number };

/** Validates the form and builds the engine input. Fields that are not on screen are never an error. */
export function buildRequest(form: SimulationForm, mode: Mode, currentYear: number): SimulationRequest {
  const errors: FormErrors = {};
  const regime = form.regime.value;
  const isSas = regime !== 'unipersonal';

  const positive = (name: FieldName, text: string, message: string, parse = parseNumber) => {
    const value = parse(text);
    if (value === null || value <= 0 || value > MAX_AMOUNT) errors[name] = message;
    return value ?? 0;
  };

  const exchangeRate = positive('rate', form.rate.value, 'Ingresá un tipo de cambio mayor que cero', parseRate);
  const amount = mode === 'normal' ? form.income.value : form.target.value;
  const typed = positive('amount', amount.text, 'Ingresá un monto mayor que cero');
  const bpc = form.bpc.value.trim() ? positive('bpc', form.bpc.value, 'Ingresá una BPC mayor que cero') : undefined;

  const cost = (name: FieldName, used: boolean, text: string) => {
    if (!used) return undefined;
    const value = parseNumber(text);
    if (value === null || value > MAX_AMOUNT) errors[name] = 'Ingresá un costo válido (0 o más)';
    return value ?? 0;
  };
  const useEscribana = isSas && form.useEscribana.value;
  const accountantCost = cost('accountantCost', form.useAccountant.value, form.accountantCost.value);
  const escribanaCost = cost('escribanaCost', useEscribana, form.escribanaCost.value);
  const facturacionCost = cost('facturacionCost', form.useFacturacion.value, form.facturacionCost.value);

  const integer = (
    name: FieldName,
    value: number | string,
    visible: boolean,
    isValid: (parsed: number) => boolean,
    message: string,
  ) => {
    const text = String(value).trim();
    const parsed = text === '' ? 0 : /^\d+$/.test(text) ? Number(text) : NaN;
    if (parsed === 0 || isValid(parsed)) return parsed;
    if (visible) errors[name] = message;
    return 0;
  };
  const count = (name: 'childrenCount' | 'disabledChildrenCount') =>
    integer(
      name,
      form.family.value[name],
      regime !== 'sas-con-caja',
      (n) => n <= MAX_CHILDREN,
      `Ingresá una cantidad entre 0 y ${MAX_CHILDREN}`,
    );
  const family: FamilySituation = {
    hasSpouse: form.family.value.hasSpouse,
    childrenCount: count('childrenCount'),
    disabledChildrenCount: count('disabledChildrenCount'),
    graduationYear: integer(
      'graduationYear',
      form.family.value.graduationYear,
      !isSas,
      (year) => year >= FIRST_GRADUATION_YEAR && year <= currentYear,
      `Ingresá un año entre ${FIRST_GRADUATION_YEAR} y ${currentYear}`,
    ),
    careerDuration: form.family.value.careerDuration,
  };

  if (Object.keys(errors).length > 0) return { errors };

  return {
    errors,
    amountUsd: amount.currency === 'UYU' ? typed / exchangeRate : typed,
    input: {
      exchangeRate,
      clientType: form.clientType.value,
      regime,
      useAccountant: form.useAccountant.value,
      useEscribana,
      useFacturacion: form.useFacturacion.value,
      accountantCost,
      escribanaCost,
      facturacionCost,
      family,
      iraeExemption: isSas ? form.iraeExemption.value : undefined,
      bpc,
      // Not left to the engine's clock: the hydration render must calculate as the server did
      year: currentYear,
      bpsCategoryBfc: form.bpsCategory.value,
      cajaCategory: form.cajaCategory.value,
      hasOtherFonasaCoverage: form.otherFonasa.value,
    },
  };
}
