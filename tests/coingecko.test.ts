import { describe, expect, it } from 'vitest';
import { normalizeMarketContext } from '../src/server/providers/coingecko.js';

describe('CoinGecko market context normalization', () => {
  it('deduplicates pools and aggregates nested liquidity, volume, and activity', () => {
    const result = normalizeMarketContext({ included: [
      { type: 'pool', id: 'pool-1', attributes: { dex_id: 'orca', reserve_in_usd: '1000', volume_usd: { h24: '2500' }, transactions: { h24: { buys: 4, sells: 3 } } } },
      { type: 'pool', id: 'pool-1', attributes: { dex_id: 'orca', reserve_in_usd: '999999' } },
      { type: 'pool', id: 'pool-2', attributes: { dex_id: 'raydium', reserve_in_usd: 500, volume_usd_24h: 700, transactions_24h: { buys: 2, sells: 1 } } }
    ] }, '2026-12-04T12:00:00.000Z');
    expect(result.poolCount).toBe(2);
    expect(result.trackedLiquidityUsd).toBe('1500');
    expect(result.volume24hUsd).toBe('3200');
    expect(result.activity24h).toEqual({ buys: 6, sells: 4, total: 10 });
    expect(result.pools[0]).toMatchObject({ poolId: 'pool-1', reserveUsd: '1000', volume24hUsd: '2500' });
    expect(result.liquidityDefinition).toContain('not guaranteed executable depth');
  });

  it('omits unavailable metrics instead of inventing zeros', () => {
    const result = normalizeMarketContext({ included: [{ type: 'pool', id: 'pool-empty', attributes: { dex_id: 'unknown' } }] });
    expect(result.poolCount).toBe(1);
    expect(result.trackedLiquidityUsd).toBeUndefined();
    expect(result.volume24hUsd).toBeUndefined();
    expect(result.activity24h).toBeUndefined();
  });
});
