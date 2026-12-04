# Setup

## Current state

The project folder currently contains Markdown documentation and a static card mockup. There is no app scaffold, package manifest, executable development server or verified install command yet. Do not treat the proposed commands below as runnable until a framework is chosen and the project is scaffolded.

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
APP_BASE_URL=http://localhost:3000
COINGECKO_API_BASE=https://pro-api.coingecko.com/api/v3
COINGECKO_API_KEY=replace_with_your_own_key
JUPITER_API_BASE=https://api.jup.ag/swap/v2
JUPITER_API_KEY=
SOLANA_RPC_URL=
DATABASE_URL=
```

`JUPITER_API_KEY` may be empty for local smoke testing if current Jupiter keyless limits permit it. Do not rely on keyless limits for production. `SOLANA_RPC_URL` and `DATABASE_URL` should remain unset if the selected wallet and snapshot implementation does not require them.

## After the application scaffold exists

The root README must replace this section with verified commands for:

1. Clone the repository.
2. Install dependencies using the committed lockfile.
3. Copy `.env.example` to the local environment file and add personal credentials.
4. Start the development server.
5. Run tests, lint and type checks.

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
- [ ] README commands have been run by someone other than the implementer.
