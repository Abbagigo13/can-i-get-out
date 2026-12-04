import { useEffect, useState } from 'react';
import type { PublicShareSnapshot } from '../shared/share';
import { shareImageUrl } from './share';

export function SnapshotPage({ id }: { id: string }) {
  const [snapshot, setSnapshot] = useState<PublicShareSnapshot>();
  const [error, setError] = useState('');
  useEffect(() => { fetch(`/api/share/${encodeURIComponent(id)}`).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error?.message ?? 'Snapshot not found.'); setSnapshot(data.snapshot); }).catch((reason) => setError(reason instanceof Error ? reason.message : 'Snapshot not found.')); }, [id]);
  return <div className="snapshot-shell"><a className="brand" href="/"><span className="brand-mark">↗</span><span>CAN I GET OUT?</span></a>{error ? <section className="snapshot-empty"><div className="eyebrow">SNAPSHOT UNAVAILABLE</div><h1>This share link is no longer available.</h1><p>{error} Snapshots expire after 24 hours and may disappear when the local server restarts.</p><a className="primary snapshot-cta" href="/">Run a fresh exit check ↗</a></section> : snapshot ? <section className="snapshot-content"><div className="eyebrow">TIMESTAMPED EXIT CHECK · {snapshot.mode === 'personal' ? 'PERSONAL AMOUNT INCLUDED' : 'STANDARD VIEW'}</div><h1>{snapshot.token.name ?? snapshot.token.symbol ?? 'Solana token'} exit check</h1><p className="snapshot-copy">Frozen at {new Date(snapshot.createdAt).toLocaleString()}. This is evidence from that moment, not a live quote.</p><img className="snapshot-image" src={shareImageUrl(snapshot)} alt="Timestamped Solana exit check share card" /><div className="snapshot-actions"><a className="primary snapshot-cta" href="/">Run a fresh exit check ↗</a></div></section> : <section className="snapshot-loading"><div className="skeleton wide" /></section>}</div>;
}
