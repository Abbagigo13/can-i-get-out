import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkSchema, USDC_MINT } from './lib/validation.js';
import { calculateComparison, toAtomicUnits } from './lib/math.js';
import { getToken, getContext } from './providers/coingecko.js';
import { getSellQuote } from './providers/jupiter.js';
import { createSnapshot, getSnapshot } from './lib/snapshots.js';
import { buildShareSvg } from '../shared/share.js';

const app = express();
app.use(express.json({ limit: '20kb' }));
const port = Number(process.env.PORT ?? 8787);
const config = {
  coingecko: { baseUrl: process.env.COINGECKO_API_BASE ?? 'https://api.coingecko.com/api/v3', apiKey: process.env.COINGECKO_API_KEY },
  jupiter: { baseUrl: process.env.JUPITER_API_BASE ?? 'https://api.jup.ag/swap/v2', apiKey: process.env.JUPITER_API_KEY }
};

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/share', (req, res) => {
  try {
    if (!req.body?.result || typeof req.body.includePersonalAmount !== 'boolean') return res.status(400).json({ status: 'error', error: { code: 'INVALID_SHARE_REQUEST', message: 'A completed result and explicit share mode are required.' } });
    const snapshot = createSnapshot({ result: req.body.result, includePersonalAmount: req.body.includePersonalAmount });
    const baseUrl = process.env.APP_BASE_URL ?? `${req.protocol}://${req.get('host')}`;
    snapshot.liveUrl = `${baseUrl}/share/${snapshot.id}`;
    snapshot.cardUrl = `${baseUrl}/api/share/${snapshot.id}/card.svg`;
    return res.status(201).json({ status: 'ok', snapshot });
  } catch {
    return res.status(400).json({ status: 'error', error: { code: 'INVALID_SHARE_REQUEST', message: 'The result could not be validated for sharing.' } });
  }
});
app.get('/api/share/:id', (req, res) => {
  const snapshot = getSnapshot(req.params.id);
  if (!snapshot) return res.status(404).json({ status: 'error', error: { code: 'SHARE_NOT_FOUND', message: 'This snapshot has expired or is unavailable.' } });
  const baseUrl = process.env.APP_BASE_URL ?? `${req.protocol}://${req.get('host')}`;
  snapshot.liveUrl ??= `${baseUrl}/share/${snapshot.id}`;
  snapshot.cardUrl ??= `${baseUrl}/api/share/${snapshot.id}/card.svg`;
  return res.json({ status: 'ok', snapshot });
});
app.get('/api/share/:id/card.svg', (req, res) => {
  const snapshot = getSnapshot(req.params.id);
  if (!snapshot) return res.status(404).type('text').send('Snapshot not found');
  return res.type('image/svg+xml').set('Cache-Control', 'public, max-age=300').send(buildShareSvg(snapshot));
});
app.post('/api/check', async (req, res) => {
  const requestId = crypto.randomUUID();
  const parsed = checkSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ status: 'error', error: { code: 'INVALID_REQUEST', message: 'Enter a valid Solana mint and positive token amount.', retryable: false, requestId } });
  try {
    const input = parsed.data;
    const token = await getToken(input.mint, config.coingecko);
    if (!token.decimals) throw new Error('TOKEN_NOT_FOUND');
    const rawAmount = toAtomicUnits(input.amount, token.decimals);
    const [quote, marketContext] = await Promise.all([
      getSellQuote(input.mint, rawAmount, USDC_MINT, config.jupiter),
      getContext(input.mint, config.coingecko).catch(() => undefined)
    ]);
    const reference = token.referencePriceUsd ? { priceUsd: token.referencePriceUsd, valueUsd: calculateComparison(input.amount, token.referencePriceUsd, quote.outputAmountUi).valueUsd, observedAt: token.observedAt, source: 'coingecko' as const } : undefined;
    const comparison = reference ? { ...calculateComparison(input.amount, reference.priceUsd, quote.outputAmountUi), basis: 'quoted USDC output versus CoinGecko reference value' } : undefined;
    return res.json({ status: 'ok', token, reference, quote, comparison, marketContext, warnings: ['Indicative quote; execution is not guaranteed.', 'CoinGecko tracked reserves describe market context, not guaranteed executable depth.'] });
  } catch (error) {
    const code = error instanceof Error ? error.message : 'PROVIDER_UNAVAILABLE';
    const known = ['INVALID_MINT', 'INVALID_AMOUNT', 'TOKEN_NOT_FOUND', 'REFERENCE_PRICE_UNAVAILABLE', 'QUOTE_NO_ROUTE', 'PROVIDER_RATE_LIMITED', 'PROVIDER_TIMEOUT'];
    const status = code === 'QUOTE_NO_ROUTE' ? 422 : code.startsWith('PROVIDER_') ? 503 : 400;
    return res.status(status).json({ status: 'error', error: { code: known.includes(code) ? code : 'PROVIDER_UNAVAILABLE', message: code === 'QUOTE_NO_ROUTE' ? 'No route is currently available for this token and amount.' : 'The live provider check could not be completed. Try again shortly.', retryable: status >= 500, requestId } });
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, '../../dist/client');
app.use(express.static(clientDir));
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  return res.sendFile(path.join(clientDir, 'index.html'));
});
app.listen(port, '0.0.0.0', () => console.log(`Can I Get Out? API listening on ${port}`));
