import DecimalModule from 'decimal.js/decimal.js';

const Decimal = DecimalModule as unknown as { new (value: string | number): any };

export function toAtomicUnits(amount: string, decimals: number): string {
  const value = new Decimal(amount);
  if (!value.isFinite() || value.lte(0) || value.decimalPlaces() > decimals) throw new Error('INVALID_AMOUNT');
  return value.mul(new Decimal(10).pow(decimals)).toFixed(0);
}

export function calculateComparison(quantity: string, priceUsd: string, outputUsd: string) {
  const reference = new Decimal(quantity).mul(priceUsd);
  const output = new Decimal(outputUsd);
  const gap = output.minus(reference);
  const gapPct = reference.gt(0) ? output.div(reference).minus(1).mul(100) : undefined;
  return {
    valueUsd: reference.toFixed(8),
    gapUsd: gap.toFixed(8),
    gapPct: gapPct?.toFixed(4)
  };
}

export function fromAtomicUnits(raw: string, decimals: number): string {
  return new Decimal(raw).div(new Decimal(10).pow(decimals)).toFixed(decimals);
}
