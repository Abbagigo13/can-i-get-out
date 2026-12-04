# Agent and Contributor Instructions

These instructions apply to coding agents and human contributors working on Can I Get Out?. Read the root [README](../README.md), [PRD](PRD.md), [API contract](API.md), and [Authentication & Security](AUTHENTICATION_AND_SECURITY.md) before implementing provider or wallet behavior.

## Non-negotiable product behavior

- The MVP is quote-only analytics. Do not add transaction construction, signing, execution, custody, or private-key handling unless the product scope is explicitly revised and separately reviewed.
- Never request a wallet signature for token-balance lookup or quote-only estimation.
- Do not call any output “guaranteed,” “safe,” “risk-free,” “rug-proof,” or a prediction.
- Do not equate CoinGecko aggregate reserves with executable sell depth. The Jupiter quote is the size-specific route estimate; CoinGecko pool data is market context.
- Use token mint addresses as identifiers. A ticker is not unique.
- Keep CoinGecko credentials server-side. Never commit credentials or place them in client bundles, share images, URLs, analytics, or error messages.
- Do not present sample/test fixtures as live market results. Mark them visually and structurally as fixtures.

## Data and calculation discipline

- Preserve money and token amounts in decimal strings / integer atomic units. Avoid binary floating-point for financial comparisons.
- Keep output denomination, token decimals, source and timestamp with each value.
- Keep CoinGecko reference valuation separate from Jupiter route output.
- If reference data or quote is absent, omit the calculation and explain why. Do not substitute zero or stale values silently.
- Label any historical delta derived from app snapshots, including its window and missing intervals.
- Confirm current provider docs before depending on a field, route, or plan entitlement.

## Privacy

- Wallet connection is optional; pasted mint and amount must remain a complete user journey.
- Do not log wallet addresses, token holdings, or custom share amounts. If diagnostics need correlation, use a random request ID.
- Public share snapshots contain only fields the user has chosen to share. Never include wallet keys, address or signature.
- Avoid embedding arbitrary input in share URLs; use an opaque, non-guessable ID.

## Engineering workflow

1. Inspect the current implementation and this documentation before editing.
2. Define expected data states and failures before building UI that assumes success.
3. Keep provider access behind adapters and normalize at boundaries.
4. Add/update unit tests for decimal conversion, gap calculations, validation, normalization and error mapping.
5. Add integration tests with mocked providers; use live provider calls only in opt-in smoke tests with valid credentials.
6. Do not include secrets in test output or screenshots.
7. Run formatter, type checks, lint, unit tests and relevant UI/accessibility checks after changes.
8. Update `docs/API.md`, `docs/ARCHITECTURE.md` and `docs/SETUP.md` whenever implementation decisions change.
9. Keep README setup instructions synchronized with working scripts; do not document commands that have not been verified from a clean clone.
10. Review the actual share preview at social dimensions and make sample-data status obvious.

## Pull request / task checklist

- [ ] Scope and acceptance criteria are described.
- [ ] Source, unit, timestamp and caveat are visible for new market values.
- [ ] Empty/loading/error/stale states are handled.
- [ ] No wallet signature or swap execution was introduced inadvertently.
- [ ] No secrets, user addresses or private balances are exposed.
- [ ] Tests and static checks pass, or failure reasons are recorded.
- [ ] User-visible text is accessible and not color-only.
- [ ] Docs and `.env.example` match the implementation.
