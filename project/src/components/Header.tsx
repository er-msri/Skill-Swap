import { useState } from 'react';
import { Wallet, RefreshCcw, GraduationCap } from 'lucide-react';
import { useStore } from '@/store';
import { View } from '@/types';

const NAV: { view: View; label: string }[] = [
  { view: 'marketplace', label: 'Marketplace' },
  { view: 'wallet', label: 'Wallet' },
  { view: 'sessions', label: 'My Sessions' },
  { view: 'mentor', label: 'Mentor Desk' },
];

export function Header({ view, onNavigate }: { view: View; onNavigate: (v: View) => void }) {
  const { db, setCurrentMemberId, reset, balance } = useStore();
  const [confirming, setConfirming] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <button onClick={() => onNavigate('landing')} className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <GraduationCap className="h-6 w-6 text-red-600" />
          SkillSwap
        </button>

        <nav className="order-3 -mx-4 w-full overflow-x-auto sm:order-none sm:mx-0 sm:w-auto">
          <div className="flex gap-1 px-4 sm:px-0">
            {NAV.map((n) => (
              <button
                key={n.view}
                onClick={() => onNavigate(n.view)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  view === n.view ? 'bg-red-600 text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-800">
            <Wallet className="h-4 w-4" />
            {balance(db.currentMemberId)} credits
          </span>
          <select
            value={db.currentMemberId}
            onChange={(e) => setCurrentMemberId(e.target.value)}
            aria-label="Switch demo member"
            className="rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800"
          >
            {db.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          {confirming ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => { reset(); setConfirming(false); }}
                className="rounded-md bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Confirm reset
              </button>
              <button
                onClick={() => setConfirming(false)}
                className="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
              >
                Keep
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirming(true)}
              title="Restore original sample data"
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
