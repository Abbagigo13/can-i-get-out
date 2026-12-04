import { useCallback, useEffect, useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { WalletReadyState } from '@solana/wallet-adapter-base';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import { formatTokenAmount, normalizeTokenBalances, type WalletTokenBalance } from './balance';

type Props = { onSelect: (mint: string, amount: string) => void };

export function WalletSelector({ onSelect }: Props) {
  const { connection } = useConnection();
  const { wallets, wallet, publicKey, select, connect, disconnect, connecting, connected } = useWallet();
  const [balances, setBalances] = useState<WalletTokenBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const loadBalances = useCallback(async () => {
    if (!publicKey) return;
    setLoading(true); setMessage('');
    try {
      const response = await connection.getParsedTokenAccountsByOwner(publicKey, { programId: TOKEN_PROGRAM_ID });
      setBalances(normalizeTokenBalances(response.value));
      if (!response.value.length) setMessage('No SPL-token balances were found for this wallet.');
    } catch {
      setBalances([]);
      setMessage('Could not read token balances from the configured Solana RPC.');
    } finally { setLoading(false); }
  }, [connection, publicKey]);

  useEffect(() => { void loadBalances(); }, [loadBalances]);

  async function handleConnect() {
    setMessage('');
    try {
      if (!wallet) {
        const installed = wallets.find((item) => item.readyState === WalletReadyState.Installed);
        const choice = installed ?? wallets[0];
        if (!choice) { setMessage('Install a Solana wallet to use read-only selection.'); return; }
        select(choice.adapter.name);
        setMessage(`${choice.adapter.name} selected. Click connect again to continue.`);
        return;
      }
      await connect();
    } catch { setMessage('Wallet connection was cancelled or unavailable.'); }
  }

  async function handleDisconnect() {
    await disconnect();
    setBalances([]);
    setMessage('Wallet disconnected. Your manual mint-and-amount flow is still available.');
  }

  if (!connected) return <div className="wallet-card"><div><div className="panel-title">OPTIONAL WALLET SELECTION</div><p>Read public SPL-token balances in this browser to choose a mint faster. No signature is requested.</p></div><button className="secondary" type="button" onClick={handleConnect} disabled={connecting}>{connecting ? 'Connecting…' : 'Connect read-only wallet'}</button>{message && <div className="wallet-message" role="status">{message}</div>}</div>;

  return <div className="wallet-card wallet-connected"><div className="wallet-card-head"><div><div className="panel-title"><i className="live-dot" /> READ-ONLY WALLET</div><p>Balances stay in this browser and are never sent to the check API.</p></div><button className="link-btn" type="button" onClick={handleDisconnect}>Disconnect</button></div><label className="wallet-select-label">Choose a token balance<select defaultValue="" onChange={(event) => { const selected = balances.find((item) => item.mint === event.target.value); if (selected) onSelect(selected.mint, formatTokenAmount(selected.amount, selected.decimals)); }} disabled={loading || !balances.length}><option value="">{loading ? 'Reading token balances…' : balances.length ? 'Select a token' : 'No SPL-token balances'}</option>{balances.map((item) => <option value={item.mint} key={item.mint}>{item.mint.slice(0, 6)}…{item.mint.slice(-4)} · {formatTokenAmount(item.amount, item.decimals)}</option>)}</select></label>{message && <div className="wallet-message" role="status">{message}</div>}</div>;
}
