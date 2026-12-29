import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useExchangeRate } from '../useExchangeRate';

const answer = (UYU: unknown) => vi.fn(async () => ({ ok: true, json: async () => ({ rates: { UYU } }) }));
const flush = () => act(async () => {});
/** A request that only ends when aborted */
const hanging = () =>
  vi.fn(
    (_: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('aborted')))),
  );

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('useExchangeRate', () => {
  it('takes a finite positive rate', async () => {
    vi.stubGlobal('fetch', answer(41.4213));
    const { result } = renderHook(() => useExchangeRate(39.5));
    await flush();

    expect(result.current).toEqual({ rate: 41.42, loading: false, error: null });
  });

  it.each([0, -3, '41', NaN, Infinity, undefined, 0.001])('rejects the rate %s', async (value) => {
    vi.stubGlobal('fetch', answer(value));
    const { result } = renderHook(() => useExchangeRate(39.5));
    await flush();

    expect(result.current.rate).toBe(39.5);
    expect(result.current.error).not.toBeNull();
  });

  it('gives up after a timeout', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', hanging());
    const { result } = renderHook(() => useExchangeRate(39.5));
    await act(() => vi.advanceTimersByTimeAsync(8000));

    expect(result.current).toMatchObject({ rate: 39.5, loading: false });
    expect(result.current.error).not.toBeNull();
  });

  it('aborts the request on unmount', () => {
    const request = hanging();
    vi.stubGlobal('fetch', request);
    const { unmount } = renderHook(() => useExchangeRate(39.5));
    unmount();

    expect(request.mock.calls[0][1]!.signal!.aborted).toBe(true);
  });
});
