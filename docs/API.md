# API and Data Contract

## Scope

This document describes intended interfaces for the MVP. Internal routes are proposals and should be finalized when the application scaffold is created. External provider requests must be checked against current provider docs and the team’s active access plan before implementation.

## External provider: CoinGecko

Use CoinGecko’s authenticated API from the server only. The on-chain endpoints support token, pool, OHLCV, trades and holder-related analytics; endpoint availability and history depth depend on plan. Relevant references:

- [DeFi & On-chain Analytics](https://docs.coingecko.com/docs/defi-onchain-analytics)
- [Pools Megafilter](https://docs.coingecko.com/reference/pools-megafilter)
- [Pool Data by Address](https://docs.coingecko.com/reference/pool-address)
- [On-chain API documentation index](https://docs.coingecko.com/)

The relevant network identifier is `solana`. A specific pool response may include price, pool creation time, transaction counts, volume, `reserve_in_usd`, pool relationships, optional composition, and launchpad/migration details when present. Do not assume every field is populated for every pool.

### CoinGecko normalization model

```ts
type MarketToken = {
  network: "solana";
  mint: string;
  name?: string;
  symbol?: string;
  decimals?: number;
  referencePriceUsd?: string; // preserve decimal precision as a string
  providerUpdatedAt?: string;
  observedAt: string;        // application fetch time
  source: "coingecko";
};

type TrackedPool = {
  poolId: string;
  address: string;
  dexId?: string;
  quoteMint?: string;
  createdAt?: string;
  reserveUsd?: string;
  volume24hUsd?: string;
  transactions24h?: { buys?: number; sells?: number };
  baseBalance?: string;
  quoteBalance?: string;
  observedAt: string;
  source: "coingecko";
};
```

Keep raw decimal values as strings until formatting to avoid floating-point errors. Never use FDV as a substitute for market cap without an explicit label. Never use a pool reserve as a quoted exit amount.

## External provider: Jupiter Swap API v2

Use the current quote-only flow documented at [Jupiter Swap API](https://developers.jup.ag/docs/swap). Send a `GET` to `/swap/v2/order` with the input mint, output mint (USDC), and token amount in raw atomic units. For a quote-only response, omit `taker`; do not request, sign, or submit a transaction. Confirm exact query parameter names, headers, token support and rate limits in the current docs during implementation.

Expected normalized internal result:

```ts
type ExitQuote = {
  inputMint: string;
  inputAmountRaw: string;
  outputMint: string;
  outputAmountRaw: string;
  outputAmountUi: string;
  router?: string;
  priceImpactPct?: string;
  quotedAt: string;         // application observation time
  providerContextSlot?: number;
  source: "jupiter";
  transactionRequested: false;
};
```

If Jupiter returns no route or an unsupported token, return a clear no-route state. Do not infer zero-value proceeds from missing quote data.

## Proposed internal endpoints

### `POST /api/check`

Performs token lookup, pool-context retrieval, reference valuation and quote-only exit estimate.

Request:

```json
{
  "network": "solana",
  "mint": "<base58-mint>",
  "amount": "1000000",
  "amountUnit": "token",
  "outputMint": "<USDC-mint>"
}
```

Response:

```json
{
  "status": "ok",
  "token": {
    "mint": "<base58-mint>",
    "name": "Example Token",
    "symbol": "EXAMPLE",
    "decimals": 6
  },
  "reference": {
    "priceUsd": "0.001",
    "valueUsd": "1000",
    "source": "coingecko",
    "observedAt": "2026-12-04T11:49:00Z"
  },
  "quote": {
    "outputAmountUi": "942.00",
    "outputSymbol": "USDC",
    "source": "jupiter",
    "quotedAt": "2026-12-04T11:49:02Z",
    "transactionRequested": false
  },
  "comparison": {
    "gapUsd": "-58.00",
    "gapPct": "-5.8",
    "basis": "quoted USDC output versus CoinGecko reference value"
  },
  "marketContext": {
    "poolCount": 3,
    "volume24hUsd": "1800000",
    "trackedLiquidityUsd": "240000",
    "activity24h": { "buys": 120, "sells": 98, "total": 218 },
    "pools": [
      { "poolId": "orca_pool_1", "dexId": "orca", "reserveUsd": "140000", "volume24hUsd": "1100000", "activity24h": { "buys": 80, "sells": 60, "total": 140 } }
    ],
    "aggregation": "sum of distinct returned CoinGecko tracked-pool values; fields missing from a pool are omitted",
    "liquidityDefinition": "CoinGecko-reported pool reserve/liquidity context, not guaranteed executable depth",
    "observedAt": "2026-12-04T11:49:00Z"
  },
  "warnings": ["Indicative quote; execution is not guaranteed."]
}
```

All values above are illustrative schema examples, not live market data. Real responses must omit unavailable fields rather than inserting sample values.

Validation rules:

- `network` is restricted to supported network ID `solana` in MVP.
- `mint` must parse as a valid Solana public key and resolve to the expected token.
- `amount` is a positive decimal string within supported precision/size limits.
- Compute raw atomic units from token decimals without unsafe floating-point conversion.
- `outputMint` is fixed to the configured USDC mint for MVP unless the product explicitly supports additional destinations.

### `GET /api/share/:id`

Returns a timestamped public snapshot by opaque ID. The current MVP stores snapshots in memory for 24 hours; a process restart removes them. The record does not include a wallet public key, wallet balance list, provider credential, or private notes. Sharing a personal amount requires explicit selection by the user.

Successful responses contain `status: "ok"` and a `snapshot` with `id`, `mode`, `createdAt`, `expiresAt`, token identity, public reference/quote/comparison fields, and absolute `cardUrl`/`liveUrl` values. Standard snapshots omit `amountLabel`; personal snapshots include it only after explicit opt-in.

`GET /api/share/:id/card.svg` returns the same frozen public result as a 1200 × 675 SVG social card. It is cacheable for five minutes while the snapshot itself remains valid. Missing or expired IDs return `404 SHARE_NOT_FOUND` for JSON and a generic text response for the SVG route.

### `POST /api/share`

Creates a share snapshot from a completed result. The request is `{ "result": <CheckResult>, "includePersonalAmount": false }`; the boolean is mandatory so the privacy choice is explicit. The server copies only public result fields, validates the Solana mint, strips wallet/private data, generates an unguessable identifier, and applies 24-hour in-memory retention. A `201` response includes the `snapshot` object with `liveUrl` and `cardUrl`.

### `GET /api/health`

Returns application health only; no credentials or provider payloads.

## Calculation contract

Let:

- `Q` = human-readable token quantity.
- `P` = CoinGecko reference price in USD per token.
- `R = Q × P` = reference value in USD.
- `O` = Jupiter quoted output in USDC, formatted to the correct decimals.

Then:

- `gapUsd = O − R`
- `gapPct = ((O / R) − 1) × 100` if `R > 0`

Display “quoted USDC output,” “CoinGecko reference value,” and quote/reference timestamps. The phrase “exit gap” is defined by this equation; it is not a guaranteed realized loss or an isolated slippage measurement. USDC depeg and denomination differences should be noted where material.

## Error response

Use a consistent shape:

```json
{
  "status": "error",
  "error": {
    "code": "QUOTE_NO_ROUTE",
    "message": "No quote is currently available for this token and amount.",
    "retryable": false,
    "requestId": "internal-request-id"
  }
}
```

Suggested codes: `INVALID_MINT`, `INVALID_AMOUNT`, `TOKEN_NOT_FOUND`, `REFERENCE_PRICE_UNAVAILABLE`, `QUOTE_NO_ROUTE`, `PROVIDER_RATE_LIMITED`, `PROVIDER_TIMEOUT`, `PROVIDER_UNAVAILABLE`, `PARTIAL_MARKET_DATA`, `SHARE_NOT_FOUND`.

Never expose provider secrets, stack traces, raw keys, or unnecessary wallet data in error bodies.

## Freshness, caching and attribution

- Return `observedAt` for every provider result.
- Use separate cache policies for relatively stable token metadata, pool context, and live quotes.
- A stale quote must be labeled and must not be passed off as fresh.
- Display CoinGecko attribution adjacent to CoinGecko-derived metrics and follow the current attribution guide/terms.
- Display Jupiter as the source of the route quote.
- Confirm rate limits and plan availability before setting production polling behavior.
