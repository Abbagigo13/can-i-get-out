import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom';
import { SolflareWalletAdapter } from '@solana/wallet-adapter-solflare';
import './styles.css';
import { USDC_MINT } from '../shared/contracts';
import { WalletSelector } from './wallet/WalletSelector';
import { ShareModal } from './ShareModal';
import { SnapshotPage } from './SnapshotPage';

type Result = any;
const exampleMint = 'So11111111111111111111111111111111111111112';

function money(value?: string, digits = 2) { return value ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: digits }).format(Number(value)) : '—'; }
function compact(value?: string) { return value ? new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value)) : '—'; }

function App() {
  const [mint, setMint] = useState('');
  const [amount, setAmount] = useState('1000');
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  async function check() {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ network: 'solana', mint, amount, amountUnit: 'token', outputMint: USDC_MINT }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? 'Check failed');
      setResult(data);
    } catch (e) { setResult(undefined); setError(e instanceof Error ? e.message : 'Check failed'); }
    finally { setLoading(false); }
  }

  return <div className="app-shell">
    <header className="nav"><a className="brand" href="#top"><span className="brand-mark">↗</span><span>CAN I GET OUT?</span></a><span className="nav-note">SOLANA EXIT CHECK</span><nav className="nav-links" aria-label="Product navigation"><a href="#how-it-works">How it works</a><a href="#features">Features</a><a href="#documentation">Docs</a><a href="#faq">FAQ</a></nav><button className="wallet-btn" type="button" disabled>Connect wallet <span>soon</span></button></header>
    <main id="top">
      <section className="hero">
        <div className="eyebrow">QUOTE-ONLY EXITABILITY ANALYTICS</div>
        <h1>What does your<br /><em>exit</em> actually say?</h1>
        <p className="lede">Compare a current Jupiter route quote with the CoinGecko reference value for a specific Solana token amount.</p>
        <div className="signal-row"><span><i className="live-dot" /> No wallet required</span><span>Never signs a trade</span><span>USDC destination</span></div>
      </section>

      <section className="check-card" aria-labelledby="check-title">
        <div className="card-heading"><div><div className="eyebrow">START A CHECK</div><h2 id="check-title">Enter a mint and amount</h2></div><span className="step">01 / 03</span></div>
        <div className="form-grid">
          <label>Solana token mint<input value={mint} onChange={e => setMint(e.target.value)} placeholder="Paste a Solana mint address" autoComplete="off" /></label>
          <label>Amount to assess<div className="amount-input"><input value={amount} onChange={e => setAmount(e.target.value)} inputMode="decimal" placeholder="1000" /><span>tokens</span></div></label>
          <button className="primary" type="button" onClick={check} disabled={loading || !mint || !amount}>{loading ? 'Checking providers…' : 'Run exit check ↗'}</button>
        </div>
        <div className="form-helper">Use the mint address as identity. A ticker alone is never enough.</div>
        {error && <div className="error" role="alert"><strong>Could not complete the check.</strong> {error}</div>}
      </section>
      <WalletSelector onSelect={(selectedMint, selectedAmount) => { setMint(selectedMint); setAmount(selectedAmount); setError(''); }} />

      {!result && !loading && <section className="empty-state"><div className="empty-icon">⌁</div><h2>Your comparison will land here.</h2><p>We’ll show the reference value, quoted USDC proceeds, the gap between them, and the market context behind the route.</p><button className="text-btn" type="button" onClick={() => setMint(exampleMint)}>Use a known Solana mint as a starting point ↗</button></section>}
      {loading && <section className="result-card loading-card"><div className="skeleton wide" /><div className="skeleton" /><div className="skeleton short" /></section>}
      {result && <ResultView result={result} onShare={() => setShareOpen(true)} />}
      <ProductGuide />
    </main>
    <footer><div><strong>CAN I GET OUT?</strong><span>Evidence before certainty.</span></div><p>Indicative only. Quotes and market conditions can change before execution.</p><p>CoinGecko data is attributed where shown · Jupiter quote-only route</p></footer>
    {shareOpen && result && <ShareModal result={result} onClose={() => setShareOpen(false)} />}
  </div>
}

function ProductGuide() {
  return <section className="product-guide" aria-label="Product guide">
    <div className="guide-intro" id="overview"><div><div className="eyebrow">THE PRODUCT, IN PLAIN ENGLISH</div><h2>Price is not the same as an exit.</h2></div><p>Can I Get Out? turns a token mint and a position size into a timestamped, quote-only comparison. It shows what a current Solana route estimates in USDC, what the reference value says, and what market context sits behind the result.</p></div>
    <div className="guide-grid" id="how-it-works"><article className="guide-card guide-wide"><div className="guide-number">01</div><div><h3>How it works</h3><p>Paste a Solana mint and enter the amount you want to assess. CoinGecko resolves the token and tracked pools, while Jupiter returns a fresh token-to-USDC route quote. The app compares those two observations without signing or submitting a transaction.</p><div className="steps"><span><b>01</b>Identify by mint</span><span><b>02</b>Compare quote to reference</span><span><b>03</b>Share a frozen result</span></div></div></article><article className="guide-card" id="features"><div className="guide-icon">◎</div><h3>Features</h3><ul><li>Manual flow with no wallet required</li><li>CoinGecko pool liquidity, volume, and activity context</li><li>Optional read-only Phantom/Solflare selection</li><li>Opaque 24-hour snapshot links and SVG cards</li></ul></article><article className="guide-card"><div className="guide-icon">⌘</div><h3>Architecture</h3><p>React and Vite power the client. Express keeps CoinGecko and Jupiter requests server-side, normalizes provider data, and exposes a quote-only API. Wallet balances stay in the browser and never enter shared snapshots.</p><div className="architecture-flow"><span>Browser</span><i>→</i><span>Express API</span><i>→</i><span>Providers</span></div></article></div>
    <div className="resource-section" id="documentation"><div className="resource-heading"><div><div className="eyebrow">BUILD NOTES &amp; REFERENCES</div><h2>Everything behind the result.</h2></div><p>Read the implementation decisions, API contracts, setup instructions, and security boundaries before building on the project.</p></div><div className="resource-grid"><a className="resource-card" href="https://github.com/Abbagigo13/can-i-get-out/blob/main/docs/API.md" target="_blank" rel="noreferrer"><span className="resource-label">API REFERENCE ↗</span><strong>Endpoints, contracts, and calculations</strong><small>Request examples, provider attribution, errors, and snapshot payloads.</small></a><a className="resource-card" id="getting-started" href="https://github.com/Abbagigo13/can-i-get-out/blob/main/docs/SETUP.md" target="_blank" rel="noreferrer"><span className="resource-label">GETTING STARTED ↗</span><strong>Run it from a clean clone</strong><small>Environment variables, provider keys, wallet boundaries, and verified commands.</small></a><a className="resource-card" href="https://github.com/Abbagigo13/can-i-get-out/blob/main/docs/ARCHITECTURE.md" target="_blank" rel="noreferrer"><span className="resource-label">TECHNICAL DOCUMENTATION ↗</span><strong>Architecture and security</strong><small>Data flow, server-side secrets, read-only wallet behavior, and privacy controls.</small></a></div></div>
    <div className="faq-section" id="faq"><div><div className="eyebrow">FAQ</div><h2>Questions worth answering before you trade.</h2></div><div className="faq-list"><details open><summary>Does this execute a swap?</summary><p>No. Jupiter is used for a quote-only estimate. The app never requests a signature and never submits a transaction.</p></details><details><summary>Do I need to connect a wallet?</summary><p>No. The manual mint-and-amount flow is the core experience. Wallet connection is optional and only helps select a token balance locally.</p></details><details><summary>Is reported liquidity guaranteed exit depth?</summary><p>No. CoinGecko tracked-pool liquidity is market context. The size-specific Jupiter quote is the relevant execution estimate, and it can change before execution.</p></details><details><summary>What does a shared card reveal?</summary><p>Standard sharing includes the mint, public market observations, timestamps, sources, and caveats. Your selected amount is hidden unless you explicitly opt in; wallet addresses and balances are never shared.</p></details></div></div>
  </section>;
}

function ResultView({ result, onShare }: { result: Result; onShare: () => void }) {
  const { token, reference, quote, comparison, marketContext } = result;
  const gap = Number(comparison?.gapPct ?? 0);
  const activity = marketContext?.activity24h;
  return <section className="result-layout" aria-live="polite">
    <div className="result-card main-result"><div className="result-top"><div><div className="eyebrow">INDICATIVE PROCEEDS · LIVE ROUTE QUOTE</div><h2>{money(quote?.outputAmountUi)} <small>USDC</small></h2></div><span className="status-pill"><i className="live-dot" /> live</span></div><div className={`gap ${gap < 0 ? 'negative' : 'positive'}`}>{gap >= 0 ? '+' : ''}{gap.toFixed(2)}% <span>vs. {money(reference?.valueUsd)} CoinGecko reference</span></div><p className="result-copy">For <strong>{amountLabel(token, quote)}</strong> at a reference price of {money(reference?.priceUsd, 6)} per token.</p><div className="meta-row"><span>Jupiter quote · quote only</span><span>{new Date(quote?.quotedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div></div>
    <aside className="result-side"><div className="mini-panel"><div className="panel-title">THE GAP</div><div className="big-number">{money(comparison?.gapUsd)}</div><div className="muted">quoted USDC output minus reference value</div></div><div className="mini-panel"><div className="panel-title">COINGECKO ON-CHAIN CONTEXT</div><div className="metrics"><Metric value={String(marketContext?.poolCount ?? '—')} label="tracked pools" /><Metric value={compact(marketContext?.volume24hUsd)} label="24h volume" /><Metric value={compact(marketContext?.trackedLiquidityUsd)} label="reported liquidity" /></div><div className="activity-row"><span>24h activity</span><strong>{activityLabel(activity)}</strong></div><p className="fine-print">{marketContext?.liquidityDefinition ?? 'Tracked-pool liquidity is market context, not guaranteed executable depth.'}</p></div></aside>
    <div className="pool-panel"><div className="panel-title">TRACKED POOL BREAKDOWN</div><div className="pool-list">{marketContext?.pools?.length ? marketContext.pools.slice(0, 5).map((pool: any) => <div className="pool-row" key={pool.poolId}><code>{shortPool(pool.poolId)}</code><span>{pool.dexId ?? 'DEX not reported'}</span><strong>{compact(pool.reserveUsd)} liquidity</strong><strong>{compact(pool.volume24hUsd)} / 24h</strong></div>) : <div className="muted">CoinGecko returned no pool-level fields for this observation.</div>}</div><p className="fine-print">{marketContext?.aggregation ?? 'No pool aggregation available.'} · observed {marketContext?.observedAt ? new Date(marketContext.observedAt).toLocaleString() : '—'}</p></div>
    <div className="disclosure"><span>Mint</span><code>{token.mint}</code><span className="source">CoinGecko observed {new Date(token.observedAt).toLocaleString()}</span></div><div className="warning"><strong>Indicative, not guaranteed.</strong> Route conditions can change. No transaction was signed or submitted.</div><div className="result-actions"><button className="secondary" type="button" onClick={onShare}>Share snapshot ↗</button><span>Standard view hides your selected amount by default.</span></div>
  </section>
}
function Metric({ value, label }: { value: string; label: string }) { return <div><strong>{value}</strong><span>{label}</span></div>; }
function activityLabel(activity?: { buys?: number; sells?: number; total?: number }) { return activity ? `${activity.total ?? '—'} swaps · ${activity.buys ?? '—'} buys / ${activity.sells ?? '—'} sells` : 'not reported'; }
function shortPool(poolId: string) { return poolId.length > 22 ? `${poolId.slice(0, 10)}…${poolId.slice(-8)}` : poolId; }
function amountLabel(token: any, quote: any) { return `${Number(quote?.inputAmountRaw) / 10 ** (token.decimals || 0)} ${token.symbol || 'tokens'}`; }

function Router() {
  const shareMatch = window.location.pathname.match(/^\/share\/([^/]+)$/);
  return shareMatch ? <SnapshotPage id={decodeURIComponent(shareMatch[1])} /> : <App />;
}

const rpcEndpoint = import.meta.env.VITE_SOLANA_RPC_URL ?? 'https://api.mainnet-beta.solana.com';
const walletAdapters = [new PhantomWalletAdapter(), new SolflareWalletAdapter()];

createRoot(document.getElementById('root')!).render(<ConnectionProvider endpoint={rpcEndpoint}><WalletProvider wallets={walletAdapters} autoConnect={false}><Router /></WalletProvider></ConnectionProvider>);
