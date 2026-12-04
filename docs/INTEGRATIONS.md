# Integrations

## 1. CoinGecko API

**Role:** core market-data provider. Supplies Solana token and pool context used to explain the reference price and surrounding market: tracked pools, reserves/liquidity, volume, transaction counts, pool metadata, and optional OHLCV/trade history.

**Access pattern:** server-side API adapter using a protected API key. The project should query only the necessary endpoints and respect plan access, terms, rate limits, cache policy and attribution requirements.

**Implementation notes:**

- Use the canonical network ID `solana` and the token mint, not symbol, for lookup.
- Pool Megafilter supports filters including network, reserve, volume, pool age and activity, and is documented as plan restricted; verify access on the actual hackathon key.
- Pool-specific data can include reserve in USD and, when requested, pool composition. Locked-liquidity percentage is updated less frequently than live quote context; do not present it as an instantaneous safety metric.
- A reported reserve total is not an executable sell quote. Keep it clearly labeled as provider-reported pool context.
- The API docs may evolve. Confirm endpoint names and response fields against current docs before coding and pin contract tests to normalized internal structures.

Useful docs: [CoinGecko on-chain guide](https://docs.coingecko.com/docs/defi-onchain-analytics), [Pools Megafilter](https://docs.coingecko.com/reference/pools-megafilter), [specific pool data](https://docs.coingecko.com/reference/pool-address), [API docs index](https://docs.coingecko.com/).

## 2. Jupiter Swap API v2

**Role:** current, amount-specific token-to-USDC route quote.

**MVP usage:** call `GET /swap/v2/order` without `taker` to obtain quote-only data. Do not ask for a transaction, sign it, or submit it. Store/return quote observation time and requested input amount. Verify current rate limits and API key requirements before release.

**Limitations:** route availability and quoted output can change; a quote is not a fill guarantee. A quote can depend on route sources and does not imply the user has a wallet connected. Display Jupiter as the source.

Docs: [Jupiter Swap API overview](https://developers.jup.ag/docs/swap).

## 3. Solana wallet and token balances

**Role:** optional convenience for selecting one of the user’s token accounts and, if chosen, using a balance as the amount to assess.

**Requirements:**

- Use a maintained Solana wallet-standard-compatible connection.
- Read public balances only; do not request signatures in MVP.
- User can still check via pasted mint and amount without connecting.
- Keep wallet data local where feasible; exclude address/balances from app logs, analytics and public share snapshots.
- Account for token decimals and multiple token accounts; aggregate carefully or allow the user to select an account-level amount.

Implementation package and supported-wallet list are not selected yet; evaluate maintained libraries at scaffold time.

## 4. Solana RPC

A Solana RPC may be used to discover SPL token balances if the chosen wallet library does not provide them. Use a configured endpoint with suitable limits; do not depend on an unspecified public RPC for production. Minimize data sent to third parties and disclose the provider if it receives a public key.

## 5. X and Telegram sharing

**Role:** distribute the card and link, not ingest social data.

- Provide a download image action, native share sheet where supported, and copy-link fallback.
- Public link should resolve to a snapshot page with appropriate Open Graph metadata and card image.
- The share image should be generated from sanitized, normalized result data. Do not fetch arbitrary token-provided image URLs without a safe allowlist/proxy.
- Include clear timestamp, mint fragment, CoinGecko/Jupiter attribution and quote caveat.
- Never auto-post to an account or publish without a user action.
- Share post copy should identify the amount as estimated and include the verification link.

## 6. Optional storage for public snapshots

A small database/object store can persist a share snapshot and card image. This is not selected. Store minimum public fields, use opaque IDs, set a retention period, and provide deletion behavior if feasible. Do not store a wallet address or wallet balance list.

## Integration readiness checklist

- [ ] Provider endpoint, plan access and terms verified.
- [ ] Secrets remain on server.
- [ ] Provider timeouts, rate limits and errors are normalized.
- [ ] Decimal and mint mapping are tested.
- [ ] Wallet connect is optional and quote-only behavior has no signature request.
- [ ] X/Telegram card preview includes truthful timestamps and disclosures.
