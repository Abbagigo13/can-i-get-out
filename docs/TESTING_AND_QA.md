# Testing and QA

## Testing goals

Prove that displayed figures correspond to the selected mint and amount, that quote and reference data are not conflated, that failures are honest, that secrets and wallet data stay private, and that the share card remains legible and attributable.

## Unit tests

### Input and amount handling

- Valid/invalid Solana mint strings.
- Zero, negative, too-large, malformed and excess-decimal token amounts.
- Conversion between UI amount and atomic units for 0, 6, 9 and other supported decimals.
- Large integer values and precision boundaries without JavaScript floating-point loss.

### Data normalization

- CoinGecko pool fields present, null, missing and malformed.
- Duplicate pool IDs are de-duplicated.
- Volume/reserve units remain USD; token and quote amounts retain correct denomination.
- Provider timestamps vs app observation timestamps are kept separate.
- FDV is not mislabeled as market cap or reference price.

### Calculations

- Correct reference value, quote gap USD, quote gap percentage.
- Zero/missing reference suppresses percentage calculation.
- Rounding for display does not change raw calculation.
- USDC output is not formatted as USD without a denomination label.
- Negative gap is not labeled “slippage” without a defined benchmark.

### Share snapshots

- Wallet key/address and unselected custom amount are absent.
- Snapshot links are opaque and not guessable in test fixtures.
- Historical timestamp remains fixed after fresh data is loaded.
- Expired/deleted snapshot produces a clear unavailable page.

## Integration tests

- Mock CoinGecko success, partial result, 429, 5xx and timeout.
- Mock Jupiter quote-only success, no route, malformed response, 429 and timeout.
- Assert quote request omits `taker` and application never calls execute/submit endpoints in MVP.
- Assert backend never returns or logs the CoinGecko key.
- Cache behavior verified by request counts and freshness labels.
- Share card render uses escaped token metadata and supplied timestamp.

## End-to-end tests

1. Pasted supported mint → amount entry → CoinGecko context → quote → result.
2. Invalid mint → validation message.
3. Unsupported token/no route → useful no-route state; no false $0 result.
4. CoinGecko failure with Jupiter quote → partial result and explicit context unavailable message.
5. Jupiter failure with CoinGecko data → context available but no invented exit estimate.
6. Wallet disconnected flow works normally.
7. Wallet connected flow lists balances read-only; no signature request appears; disconnect clears state.
8. Share preview → default standard amount → snapshot link; custom amount only appears after opt-in.
9. Open Graph preview references the correct card and frozen snapshot time.

## Visual and accessibility QA

- Test small mobile viewport, common mobile browser, desktop, and actual 1200 × 675 exported image.
- Inspect text at compressed feed-preview scale; ensure token mint, output amount and caveat do not clip.
- Verify color contrast, focus visibility, labels, logical heading order, keyboard navigation and screen-reader announcements.
- Ensure error and stale states are not communicated by color alone.
- Verify share-card disclaimer remains readable and not hidden by platform crop.

## Live smoke tests

Live provider calls must be opt-in and use developer-owned credentials via environment variables. Tests should use low request volume, avoid repeated quote polling, avoid executing transactions, redact keys and addresses from logs, and never use personal wallet balances without explicit consent.

## Release gate

- [ ] Unit, integration, E2E, lint and type checks pass.
- [ ] Clean-clone setup is reproducible.
- [ ] No real secrets in repository history/current tree.
- [ ] No transaction signing/execution path in MVP.
- [ ] CoinGecko attribution and Jupiter quote attribution appear in UI/card.
- [ ] Sample fixtures are visibly marked and isolated from live mode.
- [ ] Stale quote and no-route states are understandable.
- [ ] Public share contains no wallet address/balance without explicit design approval.
- [ ] README and video demonstrate actual behavior, not wireframe-only claims.
