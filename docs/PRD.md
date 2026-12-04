# Product Requirements Document

## 1. Product summary

**Can I Get Out?** is a Solana token exitability analytics product. It estimates the USDC proceeds a holder might receive for a chosen token amount using a current Jupiter route quote, then compares that quote with a CoinGecko reference value and explains the surrounding tracked-pool market context.

The product does not execute swaps in the MVP. It is a point-in-time decision aid, not a guarantee, trading signal, or safety rating.

## 2. Problem statement

A displayed token price multiplied by a holder’s balance is only a mark-to-market estimate. It does not answer what a market route currently quotes for selling that amount. Long-tail Solana tokens can have changing or fragmented liquidity. A user must otherwise inspect charts, pools, and swap interfaces separately, then mentally reconcile different assets, timestamps, and units.

**User problem:** “I hold or am considering this token. What does a current quote estimate for my position, how far is it from the reference value, and what market context should I inspect before I act?”

## 3. Target users

### Primary: Solana long-tail token holder

- Holds a token in a self-custody wallet or is researching a token mint.
- Wants a quick, amount-aware estimate rather than a general token price.
- Needs clear distinction between a quote and a completed trade.

### Secondary: community researcher or creator

- Wants a concise, attributable image/link to discuss a token’s current liquidity conditions.
- Needs timestamps, token identity and methodology so an audience can verify the claim.

## 4. Product principles

1. **Show evidence before scoring.** Lead with proceeds, reference value and observed context. Do not invent a black-box “safety score.”
2. **Use meaningful CoinGecko data.** CoinGecko’s on-chain data must influence discovery, context, historical views or explanations—not merely appear in a footer.
3. **Use Solana for the task.** Token identity is a Solana mint; optional read-only wallet connection can select a user’s holdings; the quote is for a Solana swap route.
4. **Be honest about uncertainty.** Show source, units, timestamps, missingness and quote limitations.
5. **Make sharing deliberate.** Do not expose a wallet or custom position amount without explicit user choice.

## 5. Goals

- Let a user estimate route output for a selected token amount in USDC.
- Make the gap between reference value and quoted proceeds understandable at a glance.
- Add CoinGecko-backed liquidity and volume context for the token’s tracked pools.
- Enable wallet-assisted token selection without requesting transaction signatures.
- Produce a shareable, verifiable Exit Card and live result page.
- Work from clean setup instructions with no committed secrets and visible CoinGecko attribution.

## 6. Non-goals for MVP

- Submitting, signing, or constructing a swap transaction.
- Custody, private-key handling, seed phrase entry, or account creation.
- Investment recommendations, “safe/unsafe” labels, rug guarantees, price forecasts, or automated trade decisions.
- Full portfolio management, cost basis, tax reporting, recurring alerts, or social feed.
- Treating aggregate reserves as guaranteed executable depth.
- Comparing every possible token and DEX in an exhaustive market scanner.

## 7. Core user journey

1. User opens the tool and enters a Solana mint or connects a wallet read-only.
2. User selects a token and specifies an amount. A connected wallet only helps select token/balance; it does not sign a transaction.
3. The application resolves token metadata and available tracked pools through CoinGecko.
4. The server requests a quote-only token-to-USDC route from Jupiter Swap API v2.
5. The result page shows reference value, indicative route output, difference, quote age, CoinGecko pool context and methodology.
6. User refreshes the estimate or shares a snapshot/live link. The share UI makes the inclusion of a custom amount an explicit choice.

## 8. Functional requirements

### FR-1: Token identification

- Accept and validate a Solana mint address.
- Resolve token name/symbol from supported data; always retain and display a shortened mint for identity.
- Never identify assets by ticker alone.
- If token data is unavailable or ambiguous, request a mint address or show a clear unsupported state.

### FR-2: Amount entry

- Accept a human-readable token quantity with decimals validated against token metadata.
- Provide optional standard comparison sizes for cards and comparison bands.
- Show the exact token amount and destination asset used for each quote.
- Prevent negative, non-finite, zero, or malformed amounts.

### FR-3: Reference value

- Obtain an explicitly sourced CoinGecko on-chain reference price where available.
- Compute reference USD value as selected token quantity × reference USD price.
- Show reference timestamp/freshness if the API provides it; if not, show fetch time and state that this is app observation time.
- Do not silently substitute an unrelated coin price or another mint’s price.

### FR-4: Exit quote

- Request a quote-only Jupiter Swap API v2 order for the selected token amount to USDC.
- Do not pass a taker wallet for quote-only operation; do not sign, build, or submit a transaction.
- Normalize raw token amount and USDC decimals correctly.
- Display estimated quote output, quote timestamp, and route availability.
- Handle no route, provider errors, stale quote and unsupported token with explicit states.

### FR-5: Exit gap

For the quote result, calculate:

- `reference_value_usd = token_quantity × CoinGecko_reference_price_usd`
- `quote_output_usd = quoted_USDC_output` (USDC is approximately USD-denominated; show denomination explicitly)
- `exit_gap_usd = quote_output_usd − reference_value_usd`
- `exit_gap_pct = (quote_output_usd / reference_value_usd − 1) × 100`, when reference value is positive

Use rounding appropriate for the displayed value, retain raw precision internally, and label the denominator and source. Do not call this “slippage” unless the specific comparison and provider definition support that term. Prefer “quote gap vs. reference value.”

### FR-6: CoinGecko context

- Show tracked pool count and available pool/liquidity/reserve and 24h volume fields with labels and units.
- If aggregating pool data, explain aggregation and de-duplicate pool IDs.
- Optional historical context may compare current data with app-stored snapshots; label snapshot-derived changes and the exact time window.
- Do not treat reserve USD as position-specific executable depth.

### FR-7: Wallet connection

- Wallet connection is optional.
- Read public SPL-token balances only to help choose a token and amount.
- Never request a signature for balance discovery or quote-only checks.
- Allow a pasted mint and amount path without a wallet.

### FR-8: Share card and link

- Create a 1200 × 675 landscape share image or equivalent high-resolution asset for social previews.
- Include token identity, reference value, quote amount, gap, time, sources, and caveat.
- Use standard comparison-size output by default. Show a personal amount only when explicitly selected.
- Never include wallet address, account identifier, or signature in the card or public URL.
- Link to a live check or immutable timestamped snapshot; do not imply the image itself updates.

### FR-9: Attribution and disclosures

- Attribute CoinGecko data wherever shown and include required attribution according to current provider guidance.
- Identify quote source as Jupiter.
- Display “indicative, not guaranteed” or equivalent near quote and on share card.
- Keep an app observation timestamp on all result surfaces.

## 9. Quality requirements

- Mobile-first responsive layout; key comparison legible without horizontal scrolling.
- Accessible contrast, keyboard navigation, form labels, and screen-reader-readable units/status.
- Never expose privileged API keys in browser bundles, public URLs, logs or cards.
- Apply server-side timeouts, bounded retries and caching to protect providers and maintain responsive UX.
- Do not fabricate live values to fill a gap. Test fixtures must be clearly separated and labeled.

## 10. Success measures

Track only privacy-respecting product events, without storing wallet addresses:

- Successful supported-mint checks / attempted checks.
- Percentage of checks that resolve both a reference price and a quote.
- Time from submit to useful result, segmented by provider outcome.
- Quote refresh usage and repeat checks on a later session, if consent and retention policy allow.
- Share actions and live-link opens, with no wallet or custom amount in analytics.
- Clear setup completion by an independent developer from a clean clone.

Targets should be set after a working baseline exists. Do not claim a success rate from synthetic data.

## 11. Acceptance criteria for hackathon MVP

- A judge can run the app from the README using documented environment variables.
- A mint lookup yields a result from real CoinGecko data, or an honest unsupported/error state.
- A supported amount can be quoted through current Jupiter API v2 in quote-only mode.
- Reference value, output denomination, gap, timestamps and source labels are visible.
- No wallet signature or transaction submission occurs in the standard flow.
- Share card preserves token identity, timestamp and disclaimers at social-image size.
- Mobile, desktop, no-route, loading, stale and provider-error states pass the QA checklist.
- CoinGecko attribution is present; repository includes `.env.example`; real credentials are not committed.

## 12. Open decisions

- Final application framework and deployment host.
- Whether share snapshots use a managed database or signed, expiring payloads. Preferred default: opaque snapshot IDs storing only public market result fields, with no wallet details.
- Exact CoinGecko reference-price endpoint and update cadence for the selected access plan; verify against live documentation before implementation.
- Whether the first release includes 6h change from app-stored snapshots. Include only after history capture and data-gap handling work.
- Final wallet-connect library and supported wallet list.
