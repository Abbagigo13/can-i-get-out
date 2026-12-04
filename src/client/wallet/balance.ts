export type WalletTokenBalance = {
  mint: string;
  amount: string;
  decimals: number;
};

type ParsedAccount = {
  account?: { data?: { parsed?: { info?: { mint?: string; tokenAmount?: { amount?: string; decimals?: number } } } } };
};

export function normalizeTokenBalances(accounts: ParsedAccount[]): WalletTokenBalance[] {
  const balances = new Map<string, WalletTokenBalance>();
  for (const account of accounts) {
    const info = account.account?.data?.parsed?.info;
    const mint = info?.mint;
    const amount = info?.tokenAmount?.amount;
    const decimals = info?.tokenAmount?.decimals;
    if (!mint || !amount || decimals === undefined || amount === '0') continue;
    const current = balances.get(mint);
    if (!current) balances.set(mint, { mint, amount, decimals });
    else balances.set(mint, { ...current, amount: (BigInt(current.amount) + BigInt(amount)).toString() });
  }
  return [...balances.values()].sort((a, b) => a.mint.localeCompare(b.mint));
}

export function formatTokenAmount(amount: string, decimals: number): string {
  const raw = amount.padStart(decimals + 1, '0');
  const split = raw.length - decimals;
  const integer = raw.slice(0, split);
  const fraction = raw.slice(split).replace(/0+$/, '');
  return fraction ? `${integer}.${fraction}` : integer;
}
