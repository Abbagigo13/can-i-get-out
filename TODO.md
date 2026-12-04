# Build status

## Phase 0 — Scaffold and decisions

- [x] Select and document a TypeScript React/Vite frontend, Express API, npm, server-only provider access, no database for Phases 0–3, and optional wallet/share work later.
- [x] Create app scripts, `.env.example`, `.gitignore`, route manifest, typecheck, lint, and test configuration.
- [x] Verify a clean install, local startup, production build, and `/api/health`; no provider key is needed to render the entry state.

## Phase 1 — Data contracts and provider adapters

- [x] Define normalized token, market context, quote, result, and error contracts.
- [x] Implement server-side CoinGecko token/reference and tracked-pool adapters with short caching and attribution-ready normalized output.
- [x] Implement Jupiter Swap API v2 `/order` quote-only adapter without `taker` and without transaction construction.
- [x] Validate Solana mint identity, positive decimal amount, token decimals, atomic conversion, no-route responses, timeouts, and rate limits.
- [x] Add unit coverage for conversion and comparison math; provider fixture/integration coverage remains open for the next pass.

## Phase 2 — Manual token check, end to end

- [x] Build the mint and amount form, loading state, error state, live API request, reference value, quoted USDC output, gap, timestamps, and caveats.
- [x] Keep the pasted mint and amount path complete without a wallet; no signature or transaction is requested.

## Phase 3 — CoinGecko context and explanation

- [x] Show tracked pool count, reported volume, reserve/liquidity context, 24h buy/sell activity, CoinGecko observation time, and the aggregation/non-executable-depth definition.
- [x] De-duplicate tracked pools and normalize nested CoinGecko volume/transaction fields without filling missing metrics with zeros.
- [x] Show a compact tracked-pool breakdown with pool identifiers, DEX labels, reported liquidity, and 24h volume.
- [x] Keep partial market context from breaking the quote result.
- [x] Add fixture-driven normalization tests for duplicate pools, nested activity fields, and missing metrics.

## Phase 5 — Wallet-assisted selection

- [x] Add optional Phantom and Solflare wallet-adapter providers with no automatic connection.
- [x] Read parsed SPL-token balances in the browser only, aggregate multiple token accounts by mint, and let the user select a mint and amount.
- [x] Keep the manual pasted mint-and-amount path complete when no wallet is installed or connected.
- [x] Do not request signatures, send wallet public keys or balances to `/api/check`, log wallet details, or persist wallet state; provide disconnect/reset.

## Later phases

- [x] 1200 × 675 SVG share card, explicit personal-amount choice, opaque snapshot links, preview/download/copy/native-share actions, and timestamped snapshot pages.
- [ ] Durable snapshot storage and social preview metadata beyond the current in-memory 24-hour MVP retention.
- [ ] Full provider-mocked integration suite, accessibility/mobile rehearsal, and demo capture.
