# Authentication and Security

## Security model

The MVP is non-custodial and quote-only. It does not need user accounts to perform a manual mint check. Wallet connection is optional and is used only to read public token balances for convenient selection. No seed phrase, private key, signing request or transaction submission belongs in this product flow.

## CoinGecko credentials

- Store the CoinGecko API key in server-side environment configuration.
- Route all privileged API requests through a server adapter.
- Never expose the key in browser JavaScript, HTML, URLs, logs, source maps, screenshots or error details.
- Restrict API routes by input schema, rate limit public callers, and set provider timeouts.
- Use the minimum plan/permissions that support the documented endpoints.
- Rotate leaked credentials and remove them from history where possible; deletion alone is not sufficient.

## Wallet connection boundaries

- Connect only through a maintained Solana wallet-standard-compatible interface.
- Explain that the app reads public token balances to populate a token picker.
- Never ask for a seed phrase/private key, sign a message as a condition of quote lookup, or request a transaction in MVP.
- Provide a disconnect/reset affordance. Clear in-memory account state on disconnect.
- Avoid transmitting wallet public key to the backend unless technically unavoidable. Prefer client-side balance reads; if public key is sent to a service, disclose why and do not persist it.
- Do not store wallet addresses or balance lists in analytics, logs, crash reports, screenshots or share snapshots.

## Share and privacy controls

- Default to standard comparison sizes rather than a wallet-derived amount.
- Before a custom amount appears in a card or public snapshot, show an explicit opt-in confirmation.
- Share URLs use random opaque IDs; do not include wallet address, raw amount, private query or API key in path/query parameters.
- Public snapshots contain only the token mint, public market result, chosen share fields, timestamps, sources, methodology version and expiry/retention metadata.
- Public token mints are not private information, but wallet holdings can be sensitive; avoid linking them.
- MVP snapshots are retained in memory for 24 hours and are pruned on access/create; process restarts remove them. A production deployment needs durable storage, deletion controls, rate limiting, and abuse monitoring before treating links as permanent.

## Input and output protection

- Validate mint length/encoding, decimal precision, input size and allowed output token.
- Treat token names, symbols, social metadata and provider strings as untrusted content; escape HTML and validate URLs.
- Avoid arbitrary remote image URLs in server-rendered share cards unless domain allowlists and safe fetch controls are implemented.
- Prevent server-side request forgery by hard-coding provider hosts rather than accepting arbitrary API URLs from users.
- Return generic public errors and retain sensitive detail only in redacted server diagnostics.

## Threat notes and mitigations

| Threat | Mitigation |
|---|---|
| API key exposed in frontend | Server-side proxy only; inspect built bundle and network requests |
| Provider quota abuse | Request validation, per-IP limits, caching, deduplication and timeouts |
| Fake ticker/mint confusion | Resolve by mint and show shortened mint persistently |
| Malicious metadata / HTML injection | Escape content, restrict links and image hosts |
| Wallet privacy leakage | Read-only client selection; no account logging; share redaction tests |
| Quote mistaken for guarantee | Prominent timestamp and caveat on page/card; no execution language |
| Public card replay/misleading freshness | Immutable timestamped snapshot, displayed time, live refresh separated |
| Snapshot enumeration | Cryptographically random opaque IDs and rate limits |
| Decimal rounding exploit / display mismatch | Atomic units, decimal library, boundary and property tests |
| Stale cache presented as current | Separate source timestamps and visible stale status |

## Operational controls

- HTTPS in production.
- Restrict CORS to the deployed app origin.
- Use content-security policy and secure headers appropriate to the selected framework.
- Keep dependencies current and review wallet/crypto packages carefully.
- Do not retain raw provider payloads longer than needed.
- Add tests that assert no signature/transaction endpoint is invoked by the normal quote flow.
