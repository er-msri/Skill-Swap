import { createContext, useCallback, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import { Toast } from '@/components/Toast';

interface ToastApi {
  showToast: (ok: boolean, message: string) => void;
}

const ToastCtx = createContext<ToastApi | null>(null);

export function ToastContext({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  const showToast = useCallback((ok: boolean, message: string) => {
    setToast({ ok, message });
  }, []);

  return (
    <ToastCtx.Provider value={{ showToast }}>
      {children}
      {toast && <Toast ok={toast.ok} message={toast.message} onClose={() => setToast(null)} />}
    </ToastCtx.Provider>
  );
}

export function useToast(): ToastApi {
  const t = useContext(ToastCtx);
  if (!t) throw new Error('useToast must be used inside ToastContext');
  return t;
}
