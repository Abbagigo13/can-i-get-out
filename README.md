# Can I Get Out?

**A wallet-aware Solana exitability check that compares a token’s chart price with a fresh, size-specific sell quote.**

> **Project status:** runnable Phase 0–6 MVP. The app supports a manual mint-and-amount flow, server-side CoinGecko/Jupiter adapters, quote/reference comparison, CoinGecko pool context, optional read-only Phantom/Solflare token selection, and timestamped share snapshots. Snapshot links are an in-memory 24-hour MVP feature; numbers shown in the wireframe are illustrative sample values, not live market data.

## The problem

A token’s displayed price is not necessarily the amount a holder can receive when selling. This gap matters most for long-tail Solana tokens, where liquidity can be split across pools and a quote for a small trade may say little about a larger position. A chart can look healthy while the proceeds for a holder’s actual position are meaningfully lower than its mark-to-market value.

Most token pages put price, volume, liquidity, and charts in separate places. The user has to assemble those signals and still may not know what a realistic exit looks like for their position size. A single “risk score” would hide the assumptions instead of helping the user understand them.

## What we’re building

**Can I Get Out?** turns those scattered signals into one clear, timestamped answer:

> **For this amount of this Solana token, what does a current route quote estimate I would receive in USDC—and how does that compare with the reference value?**

A user can paste a Solana token mint or connect a wallet in read-only mode. They choose a position amount (or select a wallet-held token), select USDC as the destination for the MVP, and receive:

- The token’s reference value and a fresh, quote-only Jupiter estimate for the selected amount.
- The dollar and percentage gap between the reference value and quoted proceeds.
- A size ladder showing how illustrative $100, $500, and $1,000 positions quote at the time of checking.
- CoinGecko on-chain context: tracked pools, reported reserve/liquidity and 24-hour volume, recent activity, and an optional chart/history view.
- A shareable Exit Card with mint identification, timestamp, source attribution, method caveat, and a link back to the live check.

The product is an **analytics and decision-support tool**, not a trading terminal. It does not sign or submit trades in the MVP and does not promise an exit, execution price, or protection from loss.

## Who it is for

The primary user is a Solana trader or token holder who owns or is considering a long-tail token and wants to judge whether the displayed price is meaningful for the amount they hold. Secondary users are community moderators, researchers, newsletter writers, and creators who need a compact, verifiable way to discuss liquidity conditions with an audience.

The product is designed for people who need to make a decision quickly but should not need to understand every pool, route, or API field to interpret the result.

## The solution and its central insight

The main insight is the **exit gap**: the difference between a reference mark value and the output of a current route quote for a stated amount. The gap is contextual, not a prediction. Its size can change with route availability, token amount, market movement, fees, and execution conditions.

CoinGecko’s API supplies more than a decorative price label. Its GeckoTerminal-powered on-chain endpoints provide token and pool data, liquidity/reserve information, volume, recent transactions, pool discovery and OHLCV; pool detail can also include pool composition. This helps the app explain what sits behind a quote and compare the quote with the broader tracked market. See [CoinGecko’s on-chain analytics guide](https://docs.coingecko.com/docs/defi-onchain-analytics) and [pool data endpoint](https://docs.coingecko.com/reference/pool-address).

Jupiter’s current Swap API v2 can provide a quote without a taker wallet or signed transaction. The MVP uses it strictly as a live route estimate; a quote is not a guaranteed fill. See [Jupiter’s Swap API docs](https://developers.jup.ag/docs/swap).

## Why build this

- **A real, specific problem:** “What might I receive for my amount?” is more actionable than “What is the token price?”
- **CoinGecko data is core:** CoinGecko identifies and contextualizes the token’s tracked pools and market conditions; it is not an attribution badge added after the fact.
- **Solana is part of the product:** the asset is identified by its Solana mint; users may connect a Solana wallet read-only to select their own holdings; the independent Jupiter quote uses Solana routes.
- **Useful after the demo:** a user can re-check a position later, compare fresh quotes, and share a dated result.
- **Shareable without hype:** the Exit Card leads with a clear comparison, discloses the time and sources, and links back to methodology. It is designed to invite scrutiny rather than imply certainty.

## Example user flow

1. Open the app and paste a token mint, or connect a Solana wallet without signing a transaction.
2. Select a token and the amount to assess. Wallet balances remain private unless the user explicitly includes an amount in a shared card.
3. The app resolves the token and its tracked pools with CoinGecko, gets a reference price, and requests a Jupiter quote for a sell to USDC.
4. The app displays estimated proceeds, the reference-value gap, quote timestamp and caveats, then shows CoinGecko pool context.
5. The user can copy a live link or export/share an image card. Shared cards use standard comparison sizes by default; the user must opt in before a personal amount appears.

## Share-card concept

The social card is designed for a 1200 × 675 landscape preview. It leads with a feed-native hook (“The chart says +18%. Your $1,000 exit says…”) and the estimated proceeds. The size ladder and pool context support the claim; a visible timestamp, mint fragment, data attribution, disclaimer, and “SAMPLE DATA” marker make the wireframe honest. The hook and numbers in the wireframe are illustrative placeholders only.

![Static Exit Card wireframe](assets/exit-card-wireframe.png)

The [editable static wireframe](assets/exit-card-wireframe.html) is included as a visual reference, not as the working product UI.

## MVP scope

### In scope

- Solana mint lookup and validation.
- CoinGecko on-chain token/pool lookup, price, pool liquidity/reserve, volume and recent market context.
- Jupiter Swap API v2 quote-only request to estimate a token-to-USDC route for a specified amount.
- Clear calculation of reference value, quote output and their difference, with units and freshness visible.
- Wallet connection in read-only mode to select an SPL-token balance; the app never requests a signature for this flow.
- Responsive token result page, shareable card, live result link, source attribution and keyless demo fixtures for local UI development.
- Clear empty, loading, unsupported-token, no-route, stale-data, and API-error states.

### Not in the MVP

- Building or submitting a swap transaction, custody, trading advice, automatic portfolio tracking, recurring alerts, push notifications, ranking tokens as “safe,” or guarantee that a quoted route will execute.
- Treating aggregate pool reserves as executable depth or as a price-impact calculation. The quote is the size-specific execution estimate; pool metrics are market context.
- Publicly exposing wallet addresses, balances, API keys, or private user data in a share image or URL.

## Data interpretation principles

1. **Show the quote, do not overstate it.** Label proceeds “estimated” and retain its timestamp. State that route conditions can change before execution.
2. **Compare like with like.** Convert the selected token amount to a reference value using the stated CoinGecko price and compare it with the Jupiter output in USDC. Display units and the calculation basis.
3. **Do not conflate liquidity with exit depth.** CoinGecko pool reserves are contextual pool data. They are not, by themselves, a promise that a given position can be sold at that value.
4. **Aggregate transparently.** When displaying multiple tracked pools, disclose whether a number is one pool or a sum of reported pool reserves. Do not add duplicate or stale observations silently.
5. **Make missing data visible.** If a mint cannot be resolved, the token has no route, or a data source is unavailable, say so rather than substituting fabricated or stale values.
6. **Keep sample data separate.** Any fixtures or screenshots that use invented values must be marked as sample/demo data.

## Proposed technical direction

The implementation can use a TypeScript web app with a responsive React UI and a small server-side API layer. Browser code should call the application backend, not CoinGecko with a privileged key. The backend will keep the CoinGecko API key server-side, normalize provider responses into an internal schema, apply short caches/rate limits, and retrieve the quote from Jupiter Swap API v2. Wallet access should use a Solana wallet-standard compatible connection flow and read balances only for the user-selected session.

This is a proposed implementation direction, not a claim that those components are already present. See [Architecture](docs/ARCHITECTURE.md), [API contract](docs/API.md), and [Integrations](docs/INTEGRATIONS.md) for decisions and tradeoffs.

## Local setup

The app requires Node.js 22+ and npm. From a clean checkout:

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. The Vite client proxies `/api` requests to the Express API on port 8787. The entry state renders without credentials. To run the checks and production build:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

Set `COINGECKO_API_KEY` for the authenticated CoinGecko plan available to you. Jupiter quote-only requests can run keyless within its current rate limit, but `JUPITER_API_KEY` is recommended for production. The server reads both keys; they are never bundled into the browser. Never put a real key in source control.

The optional wallet selector uses `VITE_SOLANA_RPC_URL` for browser-side parsed SPL-token balance reads. It supports Phantom and Solflare, does not request a signature, and never sends wallet addresses or balances to the check API. The pasted mint-and-amount flow remains complete without a wallet.

Share snapshots are created from the result screen. The standard mode hides the selected amount; enabling **Include my selected amount** is an explicit opt-in. A snapshot contains the mint, public result fields, timestamps, sources, caveats, and a random opaque ID, but no wallet address or balance list. The MVP retains snapshots in memory for 24 hours, so a process restart can make an otherwise unexpired link unavailable.

## Documentation
- [Product requirements](docs/PRD.md)
- [UX and visual design](docs/DESIGN.md)
- [System architecture](docs/ARCHITECTURE.md)
- [API contract and calculations](docs/API.md)
- [Agent and contributor guidance](docs/AGENTS.md)
- [Project overview / docs index](docs/Readme.md)
- [Project implementation plan](docs/PROJECT_IMPLEMENTATION.md)
- [Setup](docs/SETUP.md)
- [Feature development workflow](docs/FEATURE_DEVELOPMENT.md)
- [Authentication and security](docs/AUTHENTICATION_AND_SECURITY.md)
- [Integrations](docs/INTEGRATIONS.md)
- [Testing and QA](docs/TESTING_AND_QA.md)
- [Debugging](docs/DEBUGGING.md)

## Hackathon submission readiness checklist

Before a submission, the team should verify that the public app and repository both work; CoinGecko is used in a meaningful, visible way; Solana wallet connection or other Solana integration is functional; API keys are not committed or exposed to the browser; attribution appears wherever CoinGecko data is shown; the README setup steps work from a clean clone; `.env.example` contains placeholders only; the demo video is under three minutes; and screenshots show the actual working product rather than only this concept wireframe. Confirm final requirements against the live [Superteam track listing](https://superteam.fun/earn/listing/long-tail-analytics-data-and-media-with-coingecko-data).

## Disclaimer

Can I Get Out? is an informational analytics concept. Market data and quotes may be delayed, incomplete, unavailable, or changed by market conditions. An indicative quote does not guarantee execution or proceeds. Nothing in the app is investment, legal, or tax advice. Users remain responsible for their own decisions and transactions.
