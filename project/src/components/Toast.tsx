import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

export function Toast({ ok, message, onClose }: { ok: boolean; message: string; onClose: () => void }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-4 left-1/2 z-50 flex w-[min(92vw,480px)] -translate-x-1/2 items-start gap-3 rounded-lg border p-4 shadow-lg ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'
      }`}
    >
      {ok ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
      ) : (
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
      )}
      <p className="text-sm leading-relaxed">{message}</p>
      <button onClick={onClose} aria-label="Dismiss" className="ml-auto rounded p-1 hover:bg-black/5">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
