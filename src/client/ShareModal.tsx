import { useState } from 'react';
import type { CheckResult } from '../shared/contracts';
import type { PublicShareSnapshot } from '../shared/share';
import { downloadShareCard, shareImageUrl, shareLink } from './share';

type Props = { result: CheckResult; onClose: () => void };

export function ShareModal({ result, onClose }: Props) {
  const [includePersonalAmount, setIncludePersonalAmount] = useState(false);
  const [snapshot, setSnapshot] = useState<PublicShareSnapshot>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function createShare() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ result, includePersonalAmount }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message ?? 'Could not create snapshot.');
      setSnapshot(data.snapshot);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create snapshot.'); }
    finally { setBusy(false); }
  }

  async function copyLink() { if (!snapshot) return; await navigator.clipboard.writeText(shareLink(snapshot)); setMessage('Snapshot link copied.'); }
  async function nativeShare() { if (!snapshot || !navigator.share) return; await navigator.share({ title: 'Can I Get Out? exit check', text: 'Indicative Solana exit check — quote only, not guaranteed.', url: shareLink(snapshot) }); }

  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="share-modal" role="dialog" aria-modal="true" aria-labelledby="share-title"><div className="modal-head"><div><div className="eyebrow">FROZEN TIMESTAMPED CARD</div><h2 id="share-title">Share this exit check</h2></div><button className="close-btn" type="button" onClick={onClose} aria-label="Close share preview">×</button></div>{!snapshot ? <><p className="modal-copy">Create an opaque snapshot link and a 1200 × 675 card. It includes public market evidence only.</p><label className="privacy-option"><input type="checkbox" checked={includePersonalAmount} onChange={(event) => setIncludePersonalAmount(event.target.checked)} /><span><strong>Include my selected amount</strong><small>This is off by default. If enabled, the card shows the token amount used for this check. It never shows a wallet address.</small></span></label><button className="primary modal-primary" type="button" onClick={createShare} disabled={busy}>{busy ? 'Creating snapshot…' : 'Create share preview ↗'}</button>{message && <div className="wallet-message" role="status">{message}</div>}</> : <><div className="share-preview"><img src={shareImageUrl(snapshot)} alt="Share card preview" /></div><p className="snapshot-meta">This snapshot expires {new Date(snapshot.expiresAt).toLocaleString()}. It is separate from a fresh live check.</p><div className="share-actions"><button className="secondary" type="button" onClick={copyLink}>Copy link</button><button className="secondary" type="button" onClick={() => downloadShareCard(snapshot)}>Download SVG</button>{'share' in navigator && <button className="secondary" type="button" onClick={nativeShare}>Share…</button>}</div>{message && <div className="wallet-message" role="status">{message}</div>}</>}</section></div>;
}
