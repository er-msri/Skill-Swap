import { Wallet, ArrowDownRight, ArrowUpRight, Coins } from 'lucide-react';
import { useStore } from '@/store';
import { balance, fmtAmount, fmtDate, sessionTitle } from '@/lib/utils';
import { TxType } from '@/types';

const TYPE_STYLE: Record<TxType, string> = {
  Booking: 'bg-rose-50 text-rose-700',
  Refund: 'bg-amber-50 text-amber-700',
  'Mentor Earning': 'bg-emerald-50 text-emerald-700',
};

export function WalletScreen() {
  const { db, transactionsFor, currentMemberId } = useStore();
  const bal = balance(db, currentMemberId);
  const txs = transactionsFor(currentMemberId);

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Wallet</h1>
      <p className="mt-1 text-slate-600">Your credit balance and full transaction history.</p>

      <div className="mt-6 rounded-xl bg-gradient-to-r from-red-600 to-red-800 p-6 text-white shadow-sm">
        <div className="flex items-center gap-2 text-sm text-red-100">
          <Coins className="h-4 w-4" /> Current balance
        </div>
        <p className="mt-2 text-4xl font-bold">
          {bal} <span className="text-lg font-medium text-red-100">credit{bal === 1 ? '' : 's'}</span>
        </p>
        <p className="mt-2 text-xs text-red-100">Balance = 10 starting credits + every transaction in your history.</p>
      </div>

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Transactions</h2>
      {txs.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No transactions yet. Book a session from the Marketplace or earn credits by teaching.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {txs.map((t) => (
            <li key={t.id} className="flex items-center gap-3 p-4">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  t.amount >= 0 ? 'bg-emerald-50' : 'bg-rose-50'
                }`}
              >
                {t.amount >= 0 ? (
                  <ArrowUpRight className="h-4 w-4 text-emerald-600" />
                ) : (
                  <ArrowDownRight className="h-4 w-4 text-rose-600" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{sessionTitle(db, t.bookingId)}</p>
                <p className="mt-0.5 text-xs text-slate-500">{fmtDate(t.date)} · Booking {t.bookingId}</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TYPE_STYLE[t.type]}`}>{t.type}</span>
              <span className={`w-14 text-right text-sm font-bold ${t.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                {fmtAmount(t.amount)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex items-start gap-2 rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
        <Wallet className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        Every booking, refund, and mentor earning is recorded here. Your wallet is saved in this browser and restored on refresh.
      </div>
    </main>
  );
}
