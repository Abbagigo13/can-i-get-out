# System Architecture

## Status and assumptions

This is the proposed architecture for a not-yet-implemented MVP. It deliberately keeps the CoinGecko credential off the client and separates market context from a live route quote. Framework, hosting provider and database are not selected yet.

## High-level components

```text
Browser UI
  ├─ Mint + amount form
  ├─ Optional Solana wallet-standard connector (read-only balance selection)
  ├─ Result page and share preview
  └─ Calls application API only

Application API / backend-for-frontend
  ├─ Input validation and request limits
  ├─ CoinGecko adapter (authenticated server-to-server)
  ├─ Jupiter Swap API v2 quote adapter (quote only)
  ├─ Normalization and quote-gap calculation
  ├─ Short-lived cache / provider error mapping
  └─ Share snapshot persistence (public fields only)

External providers
  ├─ CoinGecko API / GeckoTerminal on-chain data
  ├─ Jupiter Swap API v2
  └─ Solana RPC or wallet-standard balance method, if needed
```

## Data flow

1. The browser submits a Solana mint and token amount to the app API. It does not send a CoinGecko secret.
2. The backend validates the mint and amount, canonicalizes the mint, and resolves token decimals and metadata. A ticker is never used as the security-sensitive identifier.
3. The CoinGecko adapter fetches on-chain token/reference data and tracked pools for the `solana` network. It normalizes provider field names and retains provider timestamps/observation time.
4. The backend calculates the selected position’s reference value from the resolved amount and reference price.
5. The Jupiter adapter requests a quote-only order from `https://api.jup.ag/swap/v2/order` using input mint, USDC output mint, and raw integer input amount. It omits the `taker` parameter and does not ask for a transaction.
6. The backend converts quote output to human-readable USDC, computes the quote gap, and returns a normalized response with separate freshness values for each source.
7. The UI displays quote and CoinGecko context in separate, labeled groups.
8. If the user shares, the app creates a snapshot that stores only the fields intentionally made public. It never stores a wallet address or signature in that record.

## Proposed boundaries

### Frontend

- Responsible for interaction, accessible formatting, wallet connection display and export/share controls.
- May read a public wallet’s SPL balances only after explicit connect and only to populate choices.
- Must not contain privileged API keys or call the privileged CoinGecko plan directly.
- Must not infer provider values from hard-coded sample fixtures outside explicit demo/development mode.

### Backend

- Responsible for provider credentials, validation, rate limits, cache, decimal conversion, normalized errors and share IDs.
- Does not sign or submit Solana transactions in MVP.
- Does not accept, store or log secret keys, seed phrases or wallet signatures.
- Logs provider status, latency and internal request IDs, not wallet address or raw personal position.

### Persistence

- Cache public provider market data using a short TTL appropriate to the provider’s documented update cadence and API plan.
- Store share snapshots only if needed for stable social previews; use opaque IDs and store no wallet address.
- Keep a clear retention policy and deletion path. Do not persist wallet balances or a custom amount beyond a share the user explicitly creates.

## Provider adapter strategy

Create narrow interfaces so API changes do not leak into UI components:

- `MarketDataProvider.getToken(mint)`
- `MarketDataProvider.getPools(mint)`
- `MarketDataProvider.getPoolHistory(poolId, interval)` (optional)
- `QuoteProvider.getSellQuote(mint, rawAmount, outputMint)`
- `WalletBalanceProvider.getTokenBalances(publicKey)` (client-side or behind an RPC adapter, as chosen)

Each response should include a source, observation timestamp, provider timestamp if available, and a status. Provider payloads should be validated before use.

## Caching and resilience

- Cache repeated CoinGecko lookups by canonical mint and query options; honor plan-specific rate limits and provider freshness.
- Do not reuse a Jupiter quote as if it were live. If showing a previous quote, mark it stale with its observation time and require an explicit refresh for a new estimate.
- Use bounded timeouts and at most a small number of retries for transient server errors. Do not retry validation errors, unsupported mint, or a no-route response blindly.
- Apply per-IP and per-session request limits to public endpoints. Coalesce duplicate in-flight provider requests where possible.
- Return partial results when appropriate (e.g. quote available but CoinGecko context unavailable), but clearly label missing fields and do not calculate a reference gap without a reference value.

## Share snapshots and Open Graph

Recommended approach: create an opaque snapshot ID and store a frozen public result plus image/rendering version. Do not encode a wallet address or hidden amount in the URL. A dynamic Open Graph route can render the image on the server or serve a generated image asset. The share page should display the original timestamped snapshot and a separate action to refresh the data. Apply caching headers without making a stale image appear live.

## Security and observability

- Keep CoinGecko API key server-only; validate all external input and escape all token/provider text before HTML output.
- Keep CORS restricted to the application’s origin in deployed environments.
- Redact credentials, wallet addresses, raw provider payloads with identifying data, and custom sizes from logs.
- Track provider latency, status codes, cache hits, quote failures and user-visible result states.
- Document data retention and privacy behavior; use HTTPS in deployed environments.

## Deployment options

Any serverless platform that supports secure environment variables and server routes may be suitable. Confirm its outbound-request limits, image rendering support, cold-start behavior, persistent-storage option and regional/privacy requirements before selection. Deployment is not selected in these docs.

## Architecture decision record

| Decision | Current direction | Reason |
|---|---|---|
| CoinGecko access | Server-side adapter | Protect key and centralize caching/normalization |
| Jupiter usage | Quote-only v2 order without `taker` | No transaction should be constructed in MVP |
| Wallet | Optional read-only connect | Personalizes token selection without custody or signatures |
| Share link | Opaque snapshot ID | Avoid public data embedded in URL and preserve timestamp |
| Risk score | No composite score | Explain observable evidence instead of overstating certainty |
