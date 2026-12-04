# Can I Get Out? implementation plan

## Stack and boundaries

Use a TypeScript React/Vite client with a small Express server. The client owns interaction and presentation; the server owns validation, CoinGecko/Jupiter credentials, provider timeouts, normalization, caching, and the comparison calculation. The MVP destination is the canonical Solana USDC mint. The server never accepts a taker wallet, constructs a transaction, signs, or submits a swap.

Use npm with a committed lockfile. Keep the first release deployable to any Node host that can serve the Vite bundle and run the Express process. Share snapshots and wallet selection remain later-phase work; no database is needed for Phases 0–3.

## Design

Three possible directions were considered: a near-black editorial fintech tool with lime signal color; a bright developer-console interface with blue system accents; and a dense terminal-inspired market monitor with amber warnings. The selected direction is the near-black editorial fintech tool.

- **Design movement:** dark editorial fintech, borrowing the restraint of premium financial instruments without implying certainty.
- **Core principles:** evidence before decoration; strong numeric hierarchy; source and timestamp beside the claim; caveats always visible.
- **Color philosophy:** charcoal and green-black surfaces create focus; lime marks action and freshness, never profit; mint and coral supplement signed values but text carries the meaning.
- **Layout paradigm:** a vertical narrative from mint entry to one dominant comparison, then supporting context in modular panels; mobile stacks the evidence rather than shrinking it.
- **Signature elements:** lime arrow mark, mono source labels, and bordered panels with restrained radial green light.
- **Interaction philosophy:** direct and calm; loading retains hierarchy, errors explain recovery, and no animation carries financial meaning.
- **Animation:** short opacity/translate transitions only, disabled under reduced-motion; provider freshness is never communicated by movement alone.
- **Typography:** Manrope for reading and large figures, DM Mono for timestamps, mints, status labels, and provider metadata.
- **Brand essence:** a fast, verifiable Solana exit check for holders who want a realistic amount-specific answer. Personality: candid, focused, evidence-led.
- **Brand voice:** “What does your exit actually say?” and “Indicative only. Check the route, not the hype.”
- **Wordmark:** uppercase wordmark with a lime ↗ mark that suggests inspection, not execution.
- **Signature brand color:** signal lime `#c6fa55`.

## Project structure

- `src/client`: React entry and responsive UI.
- `src/server`: Express API, provider adapters, validation, cache, and decimal-safe math.
- `src/shared`: contracts and constants shared by server and browser.
- `tests`: unit tests for conversion and comparison.
- `public/manus-routes.json`: declared browser route.

## Delivery sequence

Phase 0 is delivered by the runnable npm scaffold, environment template, scripts, README, and this plan. Phase 1 is delivered by typed contracts, adapters, validation, bounded cache, provider error mapping, and tests. Phase 2 is the manual mint-and-amount flow and result page. Phase 3 is the visible CoinGecko tracked-pool context with explicit attribution and non-executable-depth language. Wallet selection, snapshots, and social-card export stay behind this reliable path.
