import { useState, useEffect } from 'react';

interface ExchangeRateResult {
  rate: number;
  loading: boolean;
  error: string | null;
}

const FETCH_TIMEOUT_MS = 8000;

/**
 * Fetch the current USD → UYU exchange rate from a free API.
 * Falls back to the default on error, timeout or an unusable value.
 */
export function useExchangeRate(defaultRate: number): ExchangeRateResult {
  const [result, setResult] = useState<ExchangeRateResult>({ rate: defaultRate, loading: true, error: null });

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    let mounted = true;

    const fetchRate = async () => {
      try {
        const res = await fetch('https://api.exchangerate-api.com/v4/latest/USD', { signal: controller.signal });
        if (!res.ok) throw new Error('API error');
        const data = await res.json();
        const uyRate: unknown = data.rates?.UYU;
        const rounded = typeof uyRate === 'number' ? Math.round(uyRate * 100) / 100 : NaN;
        if (!Number.isFinite(rounded) || rounded <= 0) throw new Error('UYU rate not usable');
        if (mounted) setResult({ rate: rounded, loading: false, error: null });
      } catch (err) {
        if (!mounted) return;
        if (import.meta.env.DEV) {
          console.warn('Failed to fetch exchange rate, using default:', err);
        }
        setResult({ rate: defaultRate, loading: false, error: 'No se pudo obtener la cotización actual.' });
      } finally {
        clearTimeout(timeout);
      }
    };

    fetchRate();

    return () => {
      mounted = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [defaultRate]);

  return result;
}
