import { PublicKey } from '@solana/web3.js';
import { z } from 'zod';
import { USDC_MINT } from '../../shared/contracts.js';

export { USDC_MINT };

export function validateMint(value: string): string {
  try { return new PublicKey(value).toBase58(); } catch { throw new Error('INVALID_MINT'); }
}

export const checkSchema = z.object({
  network: z.literal('solana'),
  mint: z.string().min(32).transform(validateMint),
  amount: z.string().regex(/^\\d+(\\.\\d+)?$/, 'INVALID_AMOUNT'),
  amountUnit: z.literal('token'),
  outputMint: z.literal(USDC_MINT)
});
