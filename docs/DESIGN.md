# UX and Visual Design

## Design objective

Help a Solana token holder understand one comparison in a few seconds: **reference value versus estimated route output for a stated amount**. The design should earn attention in an X or Telegram feed while giving careful users enough context and caveats to verify the result.

## Core UX rules

- The proceeds estimate and its comparison basis are the visual focus.
- Label the output as a Jupiter quote, not a completed swap or guaranteed amount.
- Put CoinGecko pool context beside the quote, but do not let reserve metrics masquerade as executable depth.
- Use the token mint as the durable identity; token name and ticker are supporting labels.
- Show timestamps and provider/source attribution in both the app and image.
- Give users control over whether a personal position size appears in a public share.

## Information architecture

1. **Entry:** paste mint / search; optional read-only wallet connection.
2. **Token selection:** name, ticker, shortened mint; if wallet connected, user chooses an owned token and whether to use their amount.
3. **Amount and destination:** token quantity or standard comparison band; destination is USDC for MVP.
4. **Result:** quote vs reference, size ladder, CoinGecko market context, freshness/method, refresh and share actions.
5. **Share preview:** show the exact card and whether amount is standard or personal before export/copy.
6. **Live share page:** immutable timestamped result with refresh-to-live action clearly separated from the original snapshot.

## Main result page wireframe

### Mobile, top-to-bottom

```text
[CAN I GET OUT?]                         [Connect wallet]

[Token name / ticker]   [short mint]     [Change]
[Amount input: 1,000,000 tokens]          [USDC]

ESTIMATED ROUTE OUTPUT
$942 USDC
−5.8% vs. $1,000 CoinGecko reference value
Jupiter quote · updated 12:04:18 UTC
[Refresh quote]

[SIZE LADDER]
$100 → $99.60     $500 → $488     $1,000 → $942

[COINGECKO ON-CHAIN CONTEXT]
3 tracked pools | $1.8m 24h volume | reserve context
[pool breakdown / OHLCV / activity]

[Share card] [Copy live link]
Indicative only. Quote and market conditions can change.
```

On narrow screens, size bands become stacked rows, pool details collapse into a disclosure panel, and the quote never becomes a tiny label beside a chart.

## Share-card layout

### Canvas and hierarchy

- Default export: **1200 × 675 px**, landscape, dark background with high-contrast text and one restrained accent color.
- Top strip: product wordmark, “Solana Exit Check,” timestamp, and a visible demo/sample marker in mock data.
- Left/main area: feed hook, token name/ticker and shortened mint, destination, estimated USDC proceeds and gap vs reference value.
- Right area: size ladder and compact CoinGecko context metrics.
- Bottom strip: source attribution, mint fragment, quote caveat, share/live-check CTA.
- Required text stays away from extreme edges to survive cropping in feed previews. No ticker alone is sufficient token identification.

The current visual reference is [the Exit Card wireframe](../assets/exit-card-wireframe.png); editable static HTML is [here](../assets/exit-card-wireframe.html). Its values are sample values and must not be represented as live results.

### Recommended card copy pattern

- Hook: “The chart says +18%. Your $1,000 exit says…”
- Result: “~$942 estimated USDC”
- Basis: “for a position worth ~$1,000 at the CoinGecko reference price”
- Context: “3 tracked pools · $1.8M 24h volume · reserve change based on app snapshots”
- Caveat: “Indicative quote; not guaranteed. Conditions can change.”

The hook uses a change percentage only if the chosen price change window and source timestamp are shown or available on the live result. If that cannot be verified, replace it with a neutral hook such as “A $1,000 chart value is not a $1,000 exit.”

## Share interaction

1. User taps **Share card**.
2. Preview opens with options: **standard size** (default), **include my selected amount**, **copy link**, **download image**, and **share to…**.
3. If personal amount is selected, show a clear confirmation line (“This card will show the amount you entered; it will not show your wallet address.”).
4. User chooses X or Telegram share sheet or copies the link.
5. Share preview uses a frozen timestamped card. The live page clearly shows “This snapshot” and a separate “Run a fresh check” action.

Never prefill an X/Telegram post with a claim that a token is safe, guaranteed, a rug, or a recommendation. Suggested post text should say “estimated quote” and link to the method.

## Visual system

- **Background:** deep green-black / charcoal for a market-tool feel.
- **Primary highlight:** lime for navigation/action, not for implying profit.
- **Quote gap:** use a neutral signed value and accessible text label. Red/green may supplement but never replace wording.
- **Typography:** a highly legible sans serif; tabular numerals for amounts; consistent units and decimals.
- **Surfaces:** restrained border and panel treatment; avoid chart clutter and decorative candlesticks that suggest precision the data does not support.
- **Status labels:** distinct styles for live, stale, sample, unavailable, and quote-only.

## States to design

- Initial / mint entry.
- Wallet disconnected and wallet connected, read-only.
- Token resolving.
- Quote loading (retain previous quote only if visibly marked stale).
- Quote success with reference value present.
- Quote success but no reference price.
- No route found.
- Token/mint unsupported or invalid.
- Partial pool data, no tracked pools, or stale data.
- Provider rate limit / timeout / retry.
- Share preview and personal-amount privacy notice.
- Share snapshot older than a configurable age.

## Accessibility and responsive behavior

- Minimum WCAG AA contrast for normal text where feasible; do not encode direction by color only.
- Use semantic headings, explicit input labels, descriptive button text, focus states, and keyboard-operable controls.
- Announce result updates to assistive technology without moving focus unexpectedly.
- Provide screen-reader text for “minus 5.8 percent versus reference,” not only a red number.
- Respect reduced-motion preferences; animations must not carry data meaning.
- Verify card legibility at actual 1200×675 and at common compressed feed-preview sizes. Ensure no clipping, hidden mint, or unreadable disclaimer.
