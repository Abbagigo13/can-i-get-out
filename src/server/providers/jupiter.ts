import { cached } from '../lib/cache.js';
import { fromAtomicUnits } from '../lib/math.js';
import type { ExitQuote } from '../../shared/contracts.js';

type Config = { baseUrl: string; apiKey?: string };

export async function getSellQuote(inputMint: string, rawAmount: string, outputMint: string, config: Config): Promise<ExitQuote> {
  return cached(`jupiter:${inputMint}:${rawAmount}:${outputMint}`, 4_000, async () => {
    const url = new URL(`${config.baseUrl}/order`);
    url.searchParams.set('inputMint', inputMint);
    url.searchParams.set('outputMint', outputMint);
    url.searchParams.set('amount', rawAmount);
    const headers: Record<string, string> = { accept: 'application/json' };
    if (config.apiKey) headers['x-api-key'] = config.apiKey;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8_000);
    try {
      const response = await fetch(url, { headers, signal: controller.signal });
      if (response.status === 429) throw new Error('PROVIDER_RATE_LIMITED');
      if (response.status === 400 || response.status === 404) throw new Error('QUOTE_NO_ROUTE');
      if (!response.ok) throw new Error(`JUPITER_${response.status}`);
      const json = await response.json() as any;
      if (!json?.outAmount || json.transaction) throw new Error('QUOTE_NO_ROUTE');
      return {
        inputMint, inputAmountRaw: rawAmount, outputMint,
        outputAmountUi: fromAtomicUnits(String(json.outAmount), 6),
        router: json.router, priceImpactPct: json.priceImpactPct,
        quotedAt: new Date().toISOString(), source: 'jupiter', transactionRequested: false
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') throw new Error('PROVIDER_TIMEOUT');
      throw error;
    } finally { clearTimeout(timeout); }
  });
}
