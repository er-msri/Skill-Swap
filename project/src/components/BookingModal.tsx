import { useState } from 'react';
import { X, Clock } from 'lucide-react';
import { useStore } from '@/store';
import { balance, fmtDateTime, isSlotBooked, mentorName } from '@/lib/utils';

export function BookingModal({ offerId, onClose }: { offerId: string; onClose: () => void }) {
  const { db, book, currentMemberId } = useStore();
  const [slotId, setSlotId] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const offer = db.offers.find((o) => o.id === offerId);
  const now = Date.now();
  const futureSlots = offer
    ? db.slots
        .filter((s) => s.offerId === offerId && new Date(s.start).getTime() > now)
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
    : [];
  const chosen = futureSlots.find((s) => s.id === slotId);
  const myBalance = balance(db, currentMemberId);

  if (!offer) return null;

  const onBook = () => {
    if (!chosen) {
      setResult({ ok: false, message: 'Please pick a time slot first.' });
      return;
    }
    const r = book(offerId, chosen.id);
    setResult(r);
    if (r.ok) setSlotId(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        role="dialog" aria-modal="true" aria-label={`Book ${offer.title}`}
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{offer.title}</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              with {mentorName(db, offer.mentorId)} · {offer.durationMin} min · {offer.cost} credit{offer.cost === 1 ? '' : 's'}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-slate-400 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {offer.mentorId === currentMemberId ? (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm font-medium text-red-800">
            This is your own offer. You cannot book it.
          </p>
        ) : futureSlots.length === 0 ? (
          <p className="mt-6 rounded-lg bg-slate-50 p-4 text-sm font-medium text-slate-700">
            Fully Booked. There are no open time slots for this offer right now.
          </p>
        ) : (
          <>
            <h3 className="mt-6 text-sm font-semibold text-slate-700">Choose a time slot (next 7 days)</h3>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {futureSlots.map((s) => {
                const taken = isSlotBooked(db, s.id);
                return (
                  <button
                    key={s.id}
                    disabled={taken}
                    onClick={() => { setSlotId(s.id); setResult(null); }}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                      taken
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 line-through'
                        : slotId === s.id
                          ? 'border-red-600 bg-red-50 font-medium text-red-900'
                          : 'border-slate-300 text-slate-700 hover:border-red-400'
                    }`}
                  >
                    <Clock className="h-4 w-4 shrink-0" />
                    {fmtDateTime(s.start)}
                    {taken && <span className="ml-auto text-xs font-semibold">Taken</span>}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between rounded-lg bg-slate-50 p-4 text-sm">
              <span className="text-slate-600">Your balance</span>
              <span className="font-bold text-slate-900">{myBalance} credit{myBalance === 1 ? '' : 's'}</span>
            </div>

            {result && (
              <p
                role="alert"
                className={`mt-4 rounded-lg p-3 text-sm font-medium ${
                  result.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                }`}
              >
                {result.message}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                {result?.ok ? 'Done' : 'Cancel'}
              </button>
              {!result?.ok && (
                <button onClick={onBook} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
                  Confirm booking ({offer.cost} credit{offer.cost === 1 ? '' : 's'})
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
