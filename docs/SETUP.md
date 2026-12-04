# Setup

## Current state

The repository contains a TypeScript React/Vite client and Express server. The manual mint-and-amount check, CoinGecko/Jupiter context, optional read-only wallet selection, and Phase 6 share snapshots are implemented. CoinGecko and Jupiter access stays server-side, and the browser renders an honest empty state without credentials.

## Planned prerequisites

Select and document versions when the app scaffold is created. Expected categories:

- Node.js LTS and the project’s chosen package manager.
- A modern browser and a supported Solana wallet for wallet-connect testing.
- A CoinGecko API key with the required on-chain endpoint entitlement for backend integration.
- Jupiter Swap API v2 access. Keyless quote requests are documented but rate-limited; production should follow current API key/rate-limit requirements.
- Optional database credentials if immutable share snapshots require hosted persistence.

## Environment variables

The application should use a committed `.env.example` containing placeholders, never real keys. Proposed variables:

```dotenv
APP_BASE_URL=http://localhost:5173
PORT=8787
COINGECKO_API_BASE=https://api.coingecko.com/api/v3
COINGECKO_API_KEY=
JUPITER_API_BASE=https://api.jup.ag/swap/v2
JUPITER_API_KEY=
VITE_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
DEMO_MODE=false
```

`JUPITER_API_KEY` may be empty for local smoke testing if current Jupiter keyless limits permit it. Do not rely on keyless limits for production. `VITE_SOLANA_RPC_URL` is a browser-visible RPC endpoint used only for local read-only SPL-token balance discovery; it is not a secret. The wallet flow uses Phantom and Solflare adapters, does not request signatures, and does not send wallet identity or balances to the application API.

## Verified commands

The root README contains the same verified commands for:

1. Clone the repository.
2. Install dependencies using the committed lockfile with `npm install`.
3. Copy `.env.example` to `.env` and add personal credentials.
4. Start the development server with `npm run dev`.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`.

The README must identify which providers are needed for each mode. A UI-only demo with explicit fixture data may run without credentials, but fixtures must be labeled `DEMO` and must not be returned by live endpoints.

## Secret handling

- Never commit `.env`, local env files, service account files or real API keys.
- Do not place CoinGecko credentials in `NEXT_PUBLIC_*`, Vite public variables, HTML, screenshots, browser storage or client-side requests.
- Rotate a key immediately if it is accidentally pushed or shared.
- Use deployment secret management, not source files, for production credentials.

## Clean setup checklist

- [ ] Clean checkout installs from lockfile.
- [ ] `.env.example` contains only placeholders.
- [ ] No secret is required to render the landing/empty state.
- [ ] Provider credentials are only read server-side.
- [ ] Mock mode is explicit, labeled, and isolated from production configuration.
- [x] Share snapshots are public-field-only, opaque, and retained in memory for 24 hours in the MVP.
- [ ] README commands have been run by someone other than the implementer.

## Share snapshot behavior

`POST /api/share` creates an opaque timestamped snapshot and `GET /api/share/:id` serves it until its 24-hour expiry. Snapshots are intentionally in-memory for this MVP: deployments should use durable storage plus deletion/abuse controls before relying on links across process restarts. Standard share mode omits the selected amount; the user must explicitly enable the personal-amount checkbox. Wallet addresses and wallet balance lists are never copied into snapshot JSON, SVG cards, URLs, or server logs.
