# Debugging

## First checks

1. Confirm whether the user is in fixture/demo mode or live mode. Never diagnose sample values as provider output.
2. Capture the internal request ID, timestamp, endpoint category and status code. Do not record API keys, wallet address, token holdings or raw private data.
3. Determine whether failure is in input validation, CoinGecko, Jupiter, wallet/RPC, normalization, cache, or share rendering.
4. Inspect normalized safe fields, not secrets or entire provider payloads by default.
5. Reproduce with a known supported public mint and a small test amount before investigating a user-specific token.

## Setup issues

- **App won’t start:** verify Node/package versions, lockfile and documented command; compare `.env.example` with local variables.
- **Missing API key:** confirm it exists only in server environment; ensure frontend does not request CoinGecko directly.
- **Key appears invalid:** check plan and endpoint entitlement, environment name, whitespace and current provider header requirements. Never paste the key into a bug report.
- **Local UI should run without credentials:** use explicit fixture mode only and ensure the UI labels sample data.

## CoinGecko issues

- **Token not found:** validate the Solana mint and network ID, then check that the asset/pool is covered by GeckoTerminal. A missing result is not a zero price.
- **Pool count differs:** confirm endpoint pagination/filters, inclusion of pools, and de-duplication. Do not compare differently filtered totals.
- **Reserve/volume missing:** inspect nullable provider fields and endpoint plan. Keep the result partial; do not fill with 0 unless the provider explicitly reports a numeric zero.
- **Unexpected stale value:** check cache key, TTL, provider update cadence, response timestamp and app observation time separately.
- **429 response:** lower request rate, increase cache reuse, coalesce identical requests, and verify plan quota. Do not retry aggressively.
- **401/403:** check server credential, header configuration and entitlement; redact all credentials from diagnostics.

## Jupiter quote issues

- **No route:** confirm input mint, USDC output mint, raw atomic input amount and decimals. No route is a valid product state; do not convert it to $0 output.
- **Quoted output seems wildly wrong:** compare raw and UI amounts, token decimals, output decimals and requested amount. Confirm quote uses sell direction (token input → USDC output).
- **Quote changed after refresh:** expected for a live route. Keep old and new timestamps distinct; never smooth or imply guaranteed proceeds.
- **Rate limited:** verify current Jupiter keyless/keyed quota and debounce manual refresh. Do not poll on every render.
- **Transaction unexpectedly returned:** check that no `taker` or transaction flow was added. The MVP must remain quote-only; remove the transaction path and add a regression test.

## Calculation/display issues

- Trace one result using raw strings: token raw amount → UI token amount → reference price → reference value → Jupiter raw output → UI USDC output → gap.
- Check that reference value and output use the same currency basis and expected token mint.
- Check rounding only at display time.
- Confirm negative/positive sign and percentage denominator.
- Do not label a comparison as “slippage” if it is quote output versus external reference price.

## Wallet issues

- Confirm wallet is optional and the paste-mint path still works.
- Check connection state, selected public key, token account owner/mint and decimals.
- Do not request a signature to read balances or fetch quotes.
- On disconnect, clear in-memory account/balance state.
- If RPC rate limits, surface a wallet-balance unavailable state and permit manual input.

## Share image/link issues

- **Wrong preview image:** inspect Open Graph URL, image content type, HTTPS, card-generation logs and social cache. Force a versioned preview URL when refreshing metadata.
- **Snapshot appears live:** render the immutable stored timestamp and label it as a snapshot; place live refresh in a separate action.
- **Private amount leaked:** remove the snapshot, inspect logs/analytics, disable share if necessary, and add redaction tests before restoring.
- **Text clipped:** render at 1200 × 675 and platform preview scale; shorten optional context before shrinking the main amount or caveat.
- **Token name breaks markup:** verify escaping and safe URL handling.

## Escalation data

A safe bug report may include app version/commit, browser, device viewport, request ID, event timestamp, provider category/status, public mint if the reporter consents, and redacted normalized fields. Do not include `.env`, API key, seed phrase, private key, wallet balance screenshot, or unredacted logs.
