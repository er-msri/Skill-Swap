import { useState } from 'react';
import { Star, XCircle, Video } from 'lucide-react';
import { useStore } from '@/store';
import { useToast } from '@/toast';
import { fmtDateTime, mentorName } from '@/lib/utils';
import { ClassRoom } from '@/components/ClassRoom';
import { Booking, BookingStatus } from '@/types';

const STATUS_STYLE: Record<BookingStatus, string> = {
  Booked: 'bg-red-50 text-red-800 border-red-200',
  Cancelled: 'bg-slate-100 text-slate-600 border-slate-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

export function MySessions() {
  const { db, cancel, rate, currentMemberId } = useStore();
  const { showToast } = useToast();
  const myBookings = db.bookings
    .filter((b) => b.learnerId === currentMemberId)
    .sort((a, b) => {
      const ta = db.slots.find((s) => s.id === a.slotId)?.start ?? '';
      const tb = db.slots.find((s) => s.id === b.slotId)?.start ?? '';
      return new Date(tb).getTime() - new Date(ta).getTime();
    });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">My Sessions</h1>
      <p className="mt-1 text-slate-600">Sessions you booked as a learner. Cancel while Booked, and rate Completed sessions once.</p>

      {myBookings.length === 0 && (
        <p className="mt-10 rounded-lg border border-dashed border-slate-300 p-8 text-center text-slate-500">
          You have no sessions yet. Head to the Marketplace to book your first one.
        </p>
      )}

      <ul className="mt-6 space-y-4">
        {myBookings.map((b) => (
          <SessionCard
            key={b.id}
            b={b}
            onCancel={(id) => { const r = cancel(id); showToast(r.ok, r.message); }}
            onRate={(id, stars) => { const r = rate(id, stars); showToast(r.ok, r.message); }}
          />
        ))}
      </ul>
    </main>
  );
}

function SessionCard({
  b, onCancel, onRate,
}: {
  b: Booking;
  onCancel: (id: string) => void;
  onRate: (id: string, stars: number) => void;
}) {
  const { db } = useStore();
  const [inClass, setInClass] = useState(false);
  const offer = db.offers.find((o) => o.id === b.offerId);
  const slot = db.slots.find((s) => s.id === b.slotId);
  const rating = db.ratings.find((r) => r.bookingId === b.id);
  const start = slot ? new Date(slot.start) : null;
  const cancelable = b.status === 'Booked' && start !== null && start.getTime() > Date.now();
  const joinable = b.status === 'Booked' && start !== null && start.getTime() <= Date.now() + 15 * 60000;

  if (inClass) {
    return (
      <ClassRoom
        roomName={b.id}
        sessionTitle={offer?.title ?? 'Session'}
        onClose={() => setInClass(false)}
      />
    );
  }

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">Booking ID: {b.id}</p>
          <h2 className="mt-1 font-semibold text-slate-900">{offer?.title ?? 'Unknown skill'}</h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Mentor: {offer ? mentorName(db, offer.mentorId) : '—'}
          </p>
          <p className="mt-0.5 text-sm text-slate-500">Time: {slot ? fmtDateTime(slot.start) : '—'}</p>
          <p className="mt-0.5 text-sm text-slate-500">Cost: {b.cost} credit{b.cost === 1 ? '' : 's'}</p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLE[b.status]}`}>{b.status}</span>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        {b.status === 'Completed' && !rating && (
          <div className="flex items-center gap-1">
            <span className="mr-2 text-sm text-slate-600">Rate this session:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => onRate(b.id, n)}
                aria-label={`Rate ${n} star${n === 1 ? '' : 's'}`}
                className="rounded p-0.5 transition-transform hover:scale-110"
              >
                <Star className="h-6 w-6 text-amber-400 hover:fill-amber-400" />
              </button>
            ))}
          </div>
        )}
        {b.status === 'Completed' && rating && (
          <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-600">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            You rated {rating.stars} star{rating.stars === 1 ? '' : 's'}
          </span>
        )}
        {b.status !== 'Completed' && <span />}
        <div className="flex items-center gap-2">
          {joinable && (
            <button
              onClick={() => setInClass(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              <Video className="h-4 w-4" />
              Join class
            </button>
          )}
          {cancelable ? (
            <button
              onClick={() => onCancel(b.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
            >
              <XCircle className="h-4 w-4" />
              Cancel session
            </button>
          ) : b.status === 'Booked' && !joinable ? (
            <span className="text-xs text-slate-400">Join opens 15 minutes before the start time</span>
          ) : null}
        </div>
      </div>
    </li>
  );
}
