import { useState } from 'react';
import { Plus, CheckCircle2, Clock, CalendarPlus, Video } from 'lucide-react';
import { useStore } from '@/store';
import { CATEGORIES, LEVELS, fmtDateTime } from '@/lib/utils';
import { Level } from '@/types';
import { ClassRoom } from '@/components/ClassRoom';

export function MentorDesk() {
  const { db, createOffer, complete, currentMemberId } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [inClassId, setInClassId] = useState<string | null>(null);

  const myOffers = db.offers.filter((o) => o.mentorId === currentMemberId);
  const incoming = db.bookings
    .filter((b) => myOffers.some((o) => o.id === b.offerId))
    .sort((a, b) => {
      const ta = db.slots.find((s) => s.id === a.slotId)?.start ?? '';
      const tb = db.slots.find((s) => s.id === b.slotId)?.start ?? '';
      return new Date(ta).getTime() - new Date(tb).getTime();
    });

  if (inClassId) {
    const b = incoming.find((x) => x.id === inClassId);
    const title = b ? (db.offers.find((o) => o.id === b.offerId)?.title ?? 'Session') : 'Session';
    return <ClassRoom roomName={inClassId} sessionTitle={title} onClose={() => setInClassId(null)} />;
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Mentor Desk</h1>
          <p className="mt-1 text-slate-600">Manage your skill offers and the sessions learners booked with you.</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Hide form' : 'Create offer'}
        </button>
      </div>

      {showForm && <OfferForm onCreate={(input) => { const r = createOffer(input); return r; }} />}

      <h2 className="mt-8 text-lg font-semibold text-slate-900">Bookings for your offers</h2>
      {incoming.length === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No bookings yet. Create an offer above so learners can find you in the Marketplace.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {incoming.map((b) => {
            const offer = db.offers.find((o) => o.id === b.offerId)!;
            const slot = db.slots.find((s) => s.id === b.slotId);
            const learner = db.members.find((m) => m.id === b.learnerId);
            const started = slot ? new Date(slot.start).getTime() <= Date.now() : false;
            const joinable = slot ? new Date(slot.start).getTime() <= Date.now() + 15 * 60000 : false;
            return (
              <li key={b.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-slate-400">{b.id}</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-900">{offer.title}</p>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Learner: {learner?.name ?? 'Unknown'} · {slot ? fmtDateTime(slot.start) : '—'} · {b.cost} credit{b.cost === 1 ? '' : 's'}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    b.status === 'Booked'
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : b.status === 'Completed'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  {b.status}
                </span>
                {b.status === 'Booked' && (
                  <>
                    <button
                      onClick={() => setInClassId(b.id)}
                      disabled={!joinable}
                      title={joinable ? undefined : 'Joining opens 15 minutes before the start time'}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white enabled:hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      <Video className="h-4 w-4" />
                      Join class
                    </button>
                    <button
                      onClick={() => complete(b.id)}
                      disabled={!started}
                      title={started ? undefined : 'Available after the session starts'}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white enabled:hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Mark completed
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <h2 className="mt-10 text-lg font-semibold text-slate-900">Your offers ({myOffers.length})</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {myOffers.map((o) => (
          <li key={o.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="font-semibold text-slate-900">{o.title}</p>
            <p className="mt-1 text-xs text-slate-500">
              {o.category} · {o.level} · {o.durationMin} min · {o.cost} credit{o.cost === 1 ? '' : 's'}
            </p>
          </li>
        ))}
        {myOffers.length === 0 && (
          <li className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 sm:col-span-2">
            You have not listed any offers yet.
          </li>
        )}
      </ul>
    </main>
  );
}

function OfferForm({ onCreate }: { onCreate: (i: { title: string; category: string; level: Level; durationMin: number; cost: number; slotISOs: string[] }) => { ok: boolean; message: string } }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState<Level | ''>('');
  const [duration, setDuration] = useState(60);
  const [cost, setCost] = useState(2);
  const [slotInput, setSlotInput] = useState('');
  const [slots, setSlots] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const addSlot = () => {
    if (!slotInput) {
      setFeedback({ ok: false, message: 'Pick a date and time for the slot first.' });
      return;
    }
    const d = new Date(slotInput);
    if (d.getTime() <= Date.now()) {
      setFeedback({ ok: false, message: 'Time slots must be in the future.' });
      return;
    }
    if (slots.some((s) => new Date(s).getTime() === d.getTime())) {
      setFeedback({ ok: false, message: 'That time slot is already added.' });
      return;
    }
    setSlots((prev) => [...prev, d.toISOString()].sort((a, b) => +new Date(a) - +new Date(b)));
    setSlotInput('');
    setFeedback(null);
  };

  const submit = () => {
    const r = onCreate({
      title, category, level: level as Level, durationMin: Number(duration), cost: Number(cost),
      slotISOs: slots,
    });
    setFeedback(r);
    if (r.ok) {
      setTitle(''); setCategory(''); setLevel(''); setSlots([]); setSlotInput('');
    }
  };

  const inputCls = 'w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100';

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="font-semibold text-slate-900">New skill offer</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-slate-700">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Intro to Python for Beginners" className={`mt-1 ${inputCls}`} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Category</label>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`mt-1 ${inputCls}`}>
            <option value="">Choose...</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Level</label>
          <select value={level} onChange={(e) => setLevel(e.target.value as Level)} className={`mt-1 ${inputCls}`}>
            <option value="">Choose...</option>
            {LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Duration (minutes, 15–180)</label>
          <input type="number" min={15} max={180} step={5} value={duration}
            onChange={(e) => setDuration(Number(e.target.value))} className={`mt-1 ${inputCls}`} />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-700">Credit cost (1–5)</label>
          <input type="number" min={1} max={5} value={cost}
            onChange={(e) => setCost(Number(e.target.value))} className={`mt-1 ${inputCls}`} />
        </div>
        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-slate-700">Time slots (at least one, in the future)</label>
          <div className="mt-1 flex gap-2">
            <input type="datetime-local" value={slotInput} onChange={(e) => setSlotInput(e.target.value)} className={inputCls} />
            <button onClick={addSlot} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-red-600 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50">
              <CalendarPlus className="h-4 w-4" /> Add
            </button>
          </div>
          {slots.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-2">
              {slots.map((s, i) => (
                <li key={s} className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-900">
                  <Clock className="h-3 w-3" /> {fmtDateTime(s)}
                  <button
                    onClick={() => setSlots((prev) => prev.filter((_, j) => j !== i))}
                    aria-label={`Remove slot ${i + 1}`}
                    className="text-red-600 hover:text-red-900"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {feedback && (
        <p role="alert" className={`mt-4 rounded-lg p-3 text-sm font-medium ${feedback.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
          {feedback.message}
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <button onClick={submit} className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700">
          Publish offer
        </button>
      </div>
    </div>
  );
}
