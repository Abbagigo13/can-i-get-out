import { cached } from '../lib/cache.js';
import type { MarketContext, NormalizedToken } from '../../shared/contracts.js';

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
    return await response.json() as any;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('PROVIDER_TIMEOUT');
    throw error;
  } finally { clearTimeout(timeout); }
}

export async function getToken(mint: string, config: Config): Promise<NormalizedToken> {
  return cached(`cg-token:${mint}`, 30_000, async () => {
    const observedAt = now();
    const url = `${config.baseUrl}/onchain/networks/solana/tokens/${mint}?include=top_pools`;
    const json = await getJson(url, config);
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
    const pools = Array.isArray(json?.included) ? json.included.filter((item: any) => item.type === 'pool') : [];
    const unique = new Map<string, any>();
    pools.forEach((pool: any) => unique.set(String(pool.id), pool.attributes ?? {}));
    const values = [...unique.values()];
    const sum = (key: string) => values.map((pool) => Number(pool[key])).filter(Number.isFinite).reduce((a, b) => a + b, 0);
    const volume = sum('volume_usd_24h');
    const reserve = sum('reserve_in_usd');
    return {
      poolCount: values.length,
      volume24hUsd: volume ? String(volume) : undefined,
      trackedReserveUsd: reserve ? String(reserve) : undefined,
      transactions24h: values.map((pool) => Number(pool.transactions ?? 0)).filter(Number.isFinite).reduce((a, b) => a + b, 0) || undefined,
      aggregation: 'sum of distinct returned CoinGecko tracked-pool values; not executable depth',
      observedAt, source: 'coingecko'
    };
  });
}
