import { describe, expect, it } from 'vitest';
import { formatTokenAmount, normalizeTokenBalances } from '../src/client/wallet/balance';

describe('read-only wallet balance normalization', () => {
  it('aggregates multiple token accounts by mint and drops zero balances', () => {
    const balances = normalizeTokenBalances([
      { account: { data: { parsed: { info: { mint: 'mint-a', tokenAmount: { amount: '125', decimals: 2 } } } } } },
      { account: { data: { parsed: { info: { mint: 'mint-a', tokenAmount: { amount: '75', decimals: 2 } } } } } },
      { account: { data: { parsed: { info: { mint: 'mint-b', tokenAmount: { amount: '0', decimals: 6 } } } } } }
    ]);
    expect(balances).toEqual([{ mint: 'mint-a', amount: '200', decimals: 2 }]);
  });

  it('formats atomic token amounts without floating point conversion', () => {
    expect(formatTokenAmount('1000500', 6)).toBe('1.0005');
    expect(formatTokenAmount('1000000', 6)).toBe('1');
  });
});
