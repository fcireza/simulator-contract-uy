import { describe, expect, it } from 'vitest';
import { parseNumber } from '../parseNumber';

describe('parseNumber (es-UY)', () => {
  it.each([
    ['5.000', 5000],
    ['5,000', 5000],
    ['39,5', 39.5],
    ['39.5', 39.5],
    ['1.234,56', 1234.56],
    ['1,234.56', 1234.56],
    ['1.000.000', 1000000],
    ['3000', 3000],
    ['1234.567', 1234.567],
    ['0.500', 0.5],
    ['0', 0],
    [' 42 ', 42],
  ])('reads %j as %d', (text, expected) => {
    expect(parseNumber(text)).toBe(expected);
  });

  it.each(['', ' ', 'abc', '12abc', '-5', '-0,5', 'NaN', 'Infinity', '1e5', '1.2.3', '1,2,3', '$100', '9'.repeat(400)])(
    'rejects %j',
    (text) => {
      expect(parseNumber(text)).toBeNull();
    },
  );
});
