import { useState } from 'react';
import { StoreProvider } from '@/store';
import { Header } from '@/components/Header';
import { Landing } from '@/components/Landing';
import { Marketplace } from '@/components/Marketplace';
import { WalletScreen } from '@/components/Wallet';
import { MySessions } from '@/components/MySessions';
import { MentorDesk } from '@/components/MentorDesk';
import { ToastContext } from '@/toast';
import { View } from '@/types';

function Shell() {
  const [view, setView] = useState<View>('landing');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header view={view} onNavigate={setView} />
      {view === 'landing' && <Landing onNavigate={setView} />}
      {view === 'marketplace' && <Marketplace />}
      {view === 'wallet' && <WalletScreen />}
      {view === 'sessions' && <MySessions />}
      {view === 'mentor' && <MentorDesk />}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <ToastContext>
        <Shell />
      </ToastContext>
    </StoreProvider>
  );
}
