import type { CheckResult } from './contracts.js';

export type ShareMode = 'standard' | 'personal';
export type PublicShareSnapshot = {
  id: string;
  mode: ShareMode;
  createdAt: string;
  expiresAt: string;
  token: { mint: string; name?: string; symbol?: string };
  reference?: { priceUsd: string; valueUsd: string; observedAt: string };
  quote?: { outputAmountUi: string; quotedAt: string };
  comparison?: { gapUsd: string; gapPct?: string };
  marketContext?: { poolCount: number; volume24hUsd?: string; trackedLiquidityUsd?: string; activity24h?: { buys?: number; sells?: number; total?: number } };
  amountLabel?: string;
  cardUrl?: string;
  liveUrl?: string;
};

export type PublicShareInput = {
  result: CheckResult;
  includePersonalAmount: boolean;
};

function escapeXml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[character] ?? character));
}
function shortMint(mint: string) { return mint.length > 18 ? `${mint.slice(0, 9)}…${mint.slice(-7)}` : mint; }
function money(value?: string, digits = 2) { return value ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: digits }).format(Number(value)) : '—'; }
function compact(value?: string) { return value ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value)) : '—'; }

export function buildShareSvg(snapshot: PublicShareSnapshot): string {
  const tokenLabel = snapshot.token.name ?? snapshot.token.symbol ?? 'Solana token';
  const gap = snapshot.comparison?.gapPct ? `${Number(snapshot.comparison.gapPct) >= 0 ? '+' : ''}${Number(snapshot.comparison.gapPct).toFixed(2)}%` : '—';
  const gapColor = Number(snapshot.comparison?.gapPct ?? 0) < 0 ? '#ff806d' : '#91db9d';
  const amountLine = snapshot.mode === 'personal' && snapshot.amountLabel ? `For ${snapshot.amountLabel}` : 'Standard view · selected amount withheld';
  const activity = snapshot.marketContext?.activity24h?.total !== undefined ? `${snapshot.marketContext.activity24h.total} swaps / ${snapshot.marketContext.activity24h.buys ?? '—'} buys / ${snapshot.marketContext.activity24h.sells ?? '—'} sells` : 'activity not reported';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(tokenLabel)} Solana exit check</title><desc id="desc">Indicative quote comparison from CoinGecko and Jupiter. Not guaranteed.</desc>
  <defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#182219"/><stop offset=".62" stop-color="#0f1511"/><stop offset="1" stop-color="#121a14"/></linearGradient><radialGradient id="glow" cx="0" cy="0" r="1"><stop stop-color="#c6fa55" stop-opacity=".15"/><stop offset="1" stop-color="#c6fa55" stop-opacity="0"/></radialGradient></defs>
  <rect width="1200" height="675" fill="#0b0e0b"/><rect x="24" y="24" width="1152" height="627" rx="22" fill="url(#bg)" stroke="#304034"/><circle cx="70" cy="30" r="380" fill="url(#glow)"/>
  <g font-family="Arial, Helvetica, sans-serif" fill="#f2f5ee"><rect x="58" y="57" width="34" height="34" rx="10" fill="#c6fa55"/><text x="68" y="81" font-size="21" font-weight="800" fill="#11170e">↗</text><text x="107" y="79" font-size="17" font-weight="800" letter-spacing="2">CAN I GET OUT?</text><text x="325" y="79" font-size="12" fill="#94a095" letter-spacing="2">SOLANA EXIT CHECK</text><text x="1115" y="78" text-anchor="end" font-size="12" fill="#94a095">${escapeXml(new Date(snapshot.createdAt).toLocaleString())}</text>
  <text x="60" y="153" font-size="13" fill="#a8b4a8" letter-spacing="2">INDICATIVE PROCEEDS · JUPITER QUOTE ONLY</text><text x="60" y="208" font-size="25" font-weight="700">${escapeXml(tokenLabel)} <tspan fill="#a8b4a8" font-size="16">· ${escapeXml(snapshot.token.symbol ? `$${snapshot.token.symbol}` : 'SOLANA TOKEN')}</tspan></text><text x="60" y="235" font-size="13" fill="#a8b4a8">Mint ${escapeXml(shortMint(snapshot.token.mint))} · sell → USDC</text>
  <rect x="58" y="267" width="625" height="212" rx="18" fill="#c6fa55" fill-opacity=".07" stroke="#3b4a3a"/><text x="84" y="307" font-size="12" fill="#a8b4a8" letter-spacing="2">ESTIMATED USDC OUTPUT</text><text x="84" y="381" font-size="70" font-weight="800" letter-spacing="-3">${escapeXml(money(snapshot.quote?.outputAmountUi))}</text><text x="84" y="421" font-size="23" font-weight="700" fill="${gapColor}">${escapeXml(gap)} <tspan font-size="14" fill="#b4c0b4" font-weight="400">vs. ${escapeXml(money(snapshot.reference?.valueUsd))} reference</tspan></text><text x="84" y="455" font-size="13" fill="#b4c0b4">${escapeXml(amountLine)}</text>
  <rect x="720" y="150" width="400" height="329" rx="18" fill="#121912" stroke="#2f3b31"/><text x="748" y="190" font-size="12" fill="#98a797" letter-spacing="2">COINGECKO ON-CHAIN CONTEXT</text><text x="748" y="242" font-size="28" font-weight="700">${escapeXml(String(snapshot.marketContext?.poolCount ?? '—'))}</text><text x="748" y="263" font-size="12" fill="#94a095">tracked pools</text><text x="930" y="242" font-size="28" font-weight="700">${escapeXml(compact(snapshot.marketContext?.volume24hUsd))}</text><text x="930" y="263" font-size="12" fill="#94a095">24h volume</text><text x="748" y="326" font-size="28" font-weight="700">${escapeXml(compact(snapshot.marketContext?.trackedLiquidityUsd))}</text><text x="748" y="347" font-size="12" fill="#94a095">reported liquidity</text><text x="748" y="395" font-size="12" fill="#c6fa55">${escapeXml(activity)}</text><text x="748" y="432" font-size="11" fill="#849185">Liquidity is market context,</text><text x="748" y="450" font-size="11" fill="#849185">not guaranteed executable depth.</text>
  <text x="60" y="548" font-size="12" fill="#c1ccc0">Indicative, not guaranteed. Conditions can change before execution.</text><text x="60" y="572" font-size="11" fill="#849185">CoinGecko reference/context · Jupiter quote · ${escapeXml(snapshot.mode === 'personal' ? 'personal amount included by choice' : 'standard view; personal amount withheld')}</text><text x="1115" y="572" text-anchor="end" font-size="11" fill="#c6fa55">OPEN LIVE CHECK ↗</text></g></svg>`;
}
