# Project Implementation Plan

## Status

This repository currently contains documentation and a static Exit Card design reference only. The application, provider adapters, tests and deployment configuration still need to be built. This plan defines the work sequence without claiming those features already exist.

## Implementation principles

- Ship a small complete flow before adding alerts or analytics breadth.
- Keep provider keys server-side and provider fields behind typed adapters.
- Let the user complete a check without connecting a wallet.
- Quote only; never sign or submit a transaction in the MVP.
- Prefer an honest unsupported/error state to synthetic live-looking output.
- Make the result both useful on mobile and legible when shared.

## Phase 0 — Scaffold and decisions

**Work:** select a web framework, package manager, deployment target, storage strategy, wallet adapter and test stack. Initialize app, server routes, lint/typecheck/test scripts, `.gitignore`, `.env.example` and README run instructions.

**Gate:** clean install and local startup succeed; no provider key is needed to render the entry state; all setup steps verified from a fresh checkout.

## Phase 1 — Data contracts and provider adapters

**Work:** define normalized token, pool, reference price and quote types; implement server-only CoinGecko and Jupiter clients; validate mint, decimals and amounts; normalize provider errors; add short cache and request limits.

**Gate:** unit tests cover field parsing, atomic-unit conversion, empty fields, decimal precision, no-route responses, timeouts and rate limits. Live smoke tests are explicit and optional.

## Phase 2 — Manual token check, end to end

**Work:** build mint entry, amount input, token resolution, reference value, quote-only Jupiter request and result page. Add source timestamps, quote/reference gap, refresh, loading and error states.

**Gate:** a judge can check a supported token from mint entry to result. No wallet needed and no transaction or signature requested.

## Phase 3 — CoinGecko context and explanation

**Work:** display tracked pools, reserve/liquidity context, 24h volume and transaction activity where fields are available. Add pool detail/history only after field availability and plan entitlement are confirmed. Clearly label aggregation and data age.

**Gate:** pool data is attributable, de-duplicated and not described as executable depth. Partial data does not break the quote result.

## Phase 4 — Wallet-assisted selection

**Work:** add an optional wallet-standard compatible connect flow; read public SPL balances to offer token selection; allow the user to choose whether to use any balance as an input amount.

**Gate:** balance reads require no signature; disconnect/reset controls work; wallet address and balances are absent from public share snapshot, logs and analytics.

## Phase 5 — Share card and live snapshot

**Work:** implement a 1200 × 675 card, mobile result/share preview, download/copy/share actions, opaque snapshot links, appropriate Open Graph metadata, and a frozen historical result page.

**Gate:** card includes mint, units, source, quote timestamp and limitations; custom amount is opt-in; link previews show the correct image; snapshot and current data are visually distinguished.

## Phase 6 — QA, demo and submission

**Work:** run test suite, mobile/browser checks, accessibility review, security review, clean-clone setup rehearsal and provider-backed smoke test. Capture actual application screenshots and record a concise demo.

**Gate:** no unmarked fake data, no leaked credentials, README works, API attribution is visible, Solana integration works, and every demo claim is supported by the live app.

## Suggested MVP priority

1. Manual mint + amount input.
2. CoinGecko reference/pool context.
3. Jupiter quote-only output.
4. Gap math and caveats.
5. Share image/link.
6. Optional wallet selection if time allows without compromising safety or reliability.

If schedule is tight, preserve the useful, verifiable manual flow over a fragile wallet integration. The track requires meaningful Solana use; the team must ensure the shipped product’s Solana element is demonstrable, not just described.

## Definition of done

A feature is done only when its acceptance criteria, implementation, tests, loading/error states, privacy impact, accessibility, docs and demo behavior agree. Provider credentials remain private. Sample fixture mode is visually marked. README instructions are verified from a clean clone.
