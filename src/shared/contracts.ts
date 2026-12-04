export type Source = 'coingecko' | 'jupiter';

export const USDC_MINT = 'EPjFWdd5AufSSqeM2qN1xzybapC8G4wEGgZwyTDt1v';

export type CheckRequest = {
  network: 'solana';
  mint: string;
  amount: string;
  amountUnit: 'token';
  outputMint: string;
};

export type NormalizedToken = {
  mint: string;
  name?: string;
  symbol?: string;
  decimals: number;
  referencePriceUsd?: string;
  observedAt: string;
  providerUpdatedAt?: string;
  source: 'coingecko';
};

export type PoolActivity24h = { buys?: number; sells?: number; total?: number };

export type MarketPool = {
  poolId: string;
  dexId?: string;
  reserveUsd?: string;
  volume24hUsd?: string;
  activity24h?: PoolActivity24h;
  lastTradeAt?: string;
};

export type MarketContext = {
  poolCount: number;
  volume24hUsd?: string;
  trackedLiquidityUsd?: string;
  activity24h?: PoolActivity24h;
  pools: MarketPool[];
  aggregation: string;
  liquidityDefinition: string;
  observedAt: string;
  source: 'coingecko';
};

export type ExitQuote = {
  inputMint: string;
  inputAmountRaw: string;
  outputMint: string;
  outputAmountUi: string;
  router?: string;
  priceImpactPct?: string;
  quotedAt: string;
  source: 'jupiter';
  transactionRequested: false;
};

export type CheckResult = {
  status: 'ok' | 'partial';
  token: NormalizedToken;
  reference?: { priceUsd: string; valueUsd: string; observedAt: string; source: 'coingecko' };
  quote?: ExitQuote;
  comparison?: { gapUsd: string; gapPct?: string; basis: string };
  marketContext?: MarketContext;
  warnings: string[];
};

export type ApiError = {
  status: 'error';
  error: { code: string; message: string; retryable: boolean; requestId: string };
};
