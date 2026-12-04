import { cached } from '../lib/cache.js';
import type { MarketContext, MarketPool, NormalizedToken, PoolActivity24h } from '../../shared/contracts.js';

type Config = { baseUrl: string; apiKey?: string };
const now = () => new Date().toISOString();

async function getJson(url: string, config: Config) {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (config.apiKey) headers['x-cg-pro-api-key'] = config.apiKey;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(url, { headers, signal: controller.signal });
    if (response.status === 429) throw new Error('PROVIDER_RATE_LIMITED');
    if (!response.ok) throw new Error(`COINGECKO_${response.status}`);
    return await response.json() as unknown;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('PROVIDER_TIMEOUT');
    throw error;
  } finally { clearTimeout(timeout); }
}

function finiteNumber(value: unknown): number | undefined {
  const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
  return Number.isFinite(number) ? number : undefined;
}

function firstNumber(...values: unknown[]): number | undefined {
  for (const value of values) {
    const number = finiteNumber(value);
    if (number !== undefined) return number;
  }
  return undefined;
}

function sumDefined(values: Array<number | undefined>): number | undefined {
  const present = values.filter((value): value is number => value !== undefined);
  return present.length ? present.reduce((total, value) => total + value, 0) : undefined;
}

function normalizeActivity(attributes: any): PoolActivity24h | undefined {
  const buys = firstNumber(attributes.transactions?.h24?.buys, attributes.transactions_24h?.buys, attributes.buys_24h);
  const sells = firstNumber(attributes.transactions?.h24?.sells, attributes.transactions_24h?.sells, attributes.sells_24h);
  const total = firstNumber(attributes.transactions?.h24?.total, attributes.transactions_24h?.total, attributes.transactions_24h, attributes.transaction_count_24h);
  if (buys === undefined && sells === undefined && total === undefined) return undefined;
  return { buys, sells, total: total ?? (buys !== undefined || sells !== undefined ? (buys ?? 0) + (sells ?? 0) : undefined) };
}

export function normalizeMarketContext(json: any, observedAt = now()): MarketContext {
  const included = Array.isArray(json?.included) ? json.included : [];
  const poolsById = new Map<string, MarketPool>();
  for (const item of included) {
    if (item?.type !== 'pool' || !item?.id) continue;
    const attributes = item.attributes ?? {};
    const poolId = String(item.id);
    if (poolsById.has(poolId)) continue;
    const reserveUsd = firstNumber(attributes.reserve_in_usd, attributes.reserve_usd);
    const volume24hUsd = firstNumber(attributes.volume_usd?.h24, attributes.volume_usd_24h, attributes.volume_24h_usd);
    const activity24h = normalizeActivity(attributes);
    poolsById.set(poolId, {
      poolId,
      dexId: attributes.dex_id ?? item.relationships?.dex?.data?.id,
      reserveUsd: reserveUsd === undefined ? undefined : String(reserveUsd),
      volume24hUsd: volume24hUsd === undefined ? undefined : String(volume24hUsd),
      activity24h,
      lastTradeAt: attributes.last_trade_timestamp ?? attributes.last_trade_at
    });
  }
  const pools = [...poolsById.values()];
  const sum = (values: Array<number | undefined>) => sumDefined(values);
  const buys = sum(pools.map((pool) => pool.activity24h?.buys));
  const sells = sum(pools.map((pool) => pool.activity24h?.sells));
  const total = sum(pools.map((pool) => pool.activity24h?.total));
  return {
    poolCount: pools.length,
    volume24hUsd: sum(pools.map((pool) => finiteNumber(pool.volume24hUsd)))?.toString(),
    trackedLiquidityUsd: sum(pools.map((pool) => finiteNumber(pool.reserveUsd)))?.toString(),
    activity24h: buys !== undefined || sells !== undefined || total !== undefined ? { buys, sells, total: total ?? (buys ?? 0) + (sells ?? 0) } : undefined,
    pools,
    aggregation: 'sum of distinct returned CoinGecko tracked-pool values; fields missing from a pool are omitted',
    liquidityDefinition: 'CoinGecko-reported pool reserve/liquidity context, not guaranteed executable depth',
    observedAt,
    source: 'coingecko'
  };
}

export async function getToken(mint: string, config: Config): Promise<NormalizedToken> {
  return cached(`cg-token:${mint}`, 30_000, async () => {
    const observedAt = now();
    const url = `${config.baseUrl}/onchain/networks/solana/tokens/${mint}?include=top_pools`;
    const json = await getJson(url, config) as any;
    const attrs = json?.data?.attributes ?? {};
    const price = attrs.price_usd ?? attrs.token_price_usd;
    if (!price) throw new Error('REFERENCE_PRICE_UNAVAILABLE');
    return {
      mint, name: attrs.name, symbol: attrs.symbol, decimals: Number(attrs.decimals ?? 0),
      referencePriceUsd: String(price), providerUpdatedAt: attrs.updated_at, observedAt, source: 'coingecko'
    };
  });
}

export async function getContext(mint: string, config: Config): Promise<MarketContext> {
  return cached(`cg-context:${mint}`, 60_000, async () => {
    const observedAt = now();
    const url = `${config.baseUrl}/onchain/networks/solana/tokens/${mint}?include=top_pools`;
    const json = await getJson(url, config);
    return normalizeMarketContext(json, observedAt);
  });
}
