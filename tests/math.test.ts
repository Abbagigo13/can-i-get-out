import { describe, expect, it } from 'vitest';
import { calculateComparison, fromAtomicUnits, toAtomicUnits } from '../src/server/lib/math.js';

describe('decimal math', () => {
  it('converts token quantities to atomic units without float drift', () => expect(toAtomicUnits('1.234567', 6)).toBe('1234567'));
  it('rejects precision beyond token decimals', () => expect(() => toAtomicUnits('1.0000001', 6)).toThrow('INVALID_AMOUNT'));
  it('converts USDC atomic output', () => expect(fromAtomicUnits('942000000', 6)).toBe('942.000000'));
  it('calculates signed gap and percentage', () => expect(calculateComparison('1000000', '0.001', '942')).toMatchObject({ valueUsd: '1000.00000000', gapUsd: '-58.00000000', gapPct: '-5.8000' }));
});
