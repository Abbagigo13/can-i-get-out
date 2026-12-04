import { describe, expect, it } from 'vitest';
import { buildShareSvg } from '../src/shared/share.js';
import { createSnapshot, getSnapshot } from '../src/server/lib/snapshots.js';

const result: any = {
  status: 'ok',
  token: { mint: 'So11111111111111111111111111111111111111112', name: 'Sample Token', symbol: 'SAMP', decimals: 6 },
  reference: { priceUsd: '1', valueUsd: '1000', observedAt: '2026-12-04T12:00:00.000Z', source: 'coingecko' },
  quote: { inputMint: 'So11111111111111111111111111111111111111112', inputAmountRaw: '1000000000', outputMint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGgZwyTDt1v', outputAmountUi: '942', quotedAt: '2026-12-04T12:00:00.000Z', source: 'jupiter', transactionRequested: false },
  comparison: { gapUsd: '-58', gapPct: '-5.8', basis: 'quoted USDC output versus CoinGecko reference value' },
  warnings: []
};

describe('share snapshots', () => {
  it('hides the selected amount by default and uses an opaque id', () => {
    const snapshot = createSnapshot({ result, includePersonalAmount: false });
    expect(snapshot.id).toMatch(/^[a-f0-9]{32}$/);
    expect(snapshot.amountLabel).toBeUndefined();
    expect(JSON.stringify(snapshot)).not.toContain('wallet');
    expect(buildShareSvg(snapshot)).toContain('selected amount withheld');
  });

  it('includes the amount only after explicit personal opt-in', () => {
    const snapshot = createSnapshot({ result, includePersonalAmount: true });
    expect(snapshot.amountLabel).toBe('1000 SAMP');
    expect(buildShareSvg(snapshot)).toContain('personal amount included by choice');
  });

  it('escapes untrusted token metadata and reports missing IDs', () => {
    const snapshot = createSnapshot({ result: { ...result, token: { ...result.token, name: '<img onerror="x">' } }, includePersonalAmount: false });
    const svg = buildShareSvg(snapshot);
    expect(svg).toContain('&lt;img onerror=&quot;x&quot;&gt;');
    expect(svg).not.toContain('<img onerror');
    expect(getSnapshot('not-a-real-snapshot')).toBeUndefined();
  });
});
