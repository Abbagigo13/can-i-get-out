import crypto from 'node:crypto';
import { validateMint } from './validation.js';
import type { CheckResult } from '../../shared/contracts.js';
import type { PublicShareInput, PublicShareSnapshot } from '../../shared/share.js';

const RETENTION_MS = 24 * 60 * 60 * 1000;
const snapshots = new Map<string, PublicShareSnapshot>();

function formatTokenAmount(amount: string, decimals: number): string {
  const raw = amount.padStart(decimals + 1, '0');
  const split = raw.length - decimals;
  const fraction = raw.slice(split).replace(/0+$/, '');
  return fraction ? `${raw.slice(0, split)}.${fraction}` : raw.slice(0, split);
}

function copySnapshot(input: PublicShareInput, now = new Date()): PublicShareSnapshot {
  const result = input.result as CheckResult;
  const mint = validateMint(result.token.mint);
  const createdAt = now.toISOString();
  const id = crypto.randomUUID().replaceAll('-', '');
  const snapshot: PublicShareSnapshot = {
    id,
    mode: input.includePersonalAmount ? 'personal' : 'standard',
    createdAt,
    expiresAt: new Date(now.getTime() + RETENTION_MS).toISOString(),
    token: { mint, name: result.token.name, symbol: result.token.symbol },
    reference: result.reference ? { priceUsd: result.reference.priceUsd, valueUsd: result.reference.valueUsd, observedAt: result.reference.observedAt } : undefined,
    quote: result.quote ? { outputAmountUi: result.quote.outputAmountUi, quotedAt: result.quote.quotedAt } : undefined,
    comparison: result.comparison ? { gapUsd: result.comparison.gapUsd, gapPct: result.comparison.gapPct } : undefined,
    marketContext: result.marketContext ? {
      poolCount: result.marketContext.poolCount,
      volume24hUsd: result.marketContext.volume24hUsd,
      trackedLiquidityUsd: result.marketContext.trackedLiquidityUsd,
      activity24h: result.marketContext.activity24h
    } : undefined
  };
  if (input.includePersonalAmount && result.quote) {
    snapshot.amountLabel = formatTokenAmount(result.quote.inputAmountRaw, result.token.decimals) + ` ${result.token.symbol ?? 'tokens'}`;
  }
  return snapshot;
}

function prune(now = Date.now()) {
  for (const [id, snapshot] of snapshots) if (Date.parse(snapshot.expiresAt) <= now) snapshots.delete(id);
}

export function createSnapshot(input: PublicShareInput): PublicShareSnapshot {
  prune();
  const snapshot = copySnapshot(input);
  snapshots.set(snapshot.id, snapshot);
  return snapshot;
}

export function getSnapshot(id: string): PublicShareSnapshot | undefined {
  prune();
  const snapshot = snapshots.get(id);
  if (!snapshot) return undefined;
  return snapshot;
}
