import { useMemo, useState } from 'react';
import { Search, Star, Clock, Calendar, Lock } from 'lucide-react';
import { useStore } from '@/store';
import { CATEGORIES, LEVELS, mentorName, offerRating, openSlotCount } from '@/lib/utils';
import { Offer } from '@/types';
import { BookingModal } from '@/components/BookingModal';

type SortKey = 'rating-desc' | 'cost-asc' | 'cost-desc';

export function Marketplace() {
  const { db, currentMemberId } = useStore();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [level, setLevel] = useState('All');
  const [sort, setSort] = useState<SortKey>('rating-desc');
  const [booking, setBooking] = useState<Offer | null>(null);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const now = Date.now();
    const list = db.offers.filter((o) => {
      if (needle && !o.title.toLowerCase().includes(needle) && !mentorName(db, o.mentorId).toLowerCase().includes(needle)) return false;
      if (cat !== 'All' && o.category !== cat) return false;
      if (level !== 'All' && o.level !== level) return false;
      return true;
    });
    list.sort((a, b) => {
      if (sort === 'rating-desc') return offerRating(db, b.id) - offerRating(db, a.id);
      if (sort === 'cost-asc') return a.cost - b.cost;
      return b.cost - a.cost;
    });
    void now;
    return list;
  }, [db, q, cat, level, sort]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Marketplace</h1>
      <p className="mt-1 text-slate-600">Book a session from another member and pay with credits.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by title or mentor..."
            className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100"
          />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option>All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Filter by level"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option>All</option>
          {LEVELS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort offers"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
          <option value="rating-desc">Top rated</option>
          <option value="cost-asc">Lowest cost</option>
          <option value="cost-desc">Highest cost</option>
        </select>
      </div>

      {results.length === 0 && (
        <p className="mt-10 text-center text-slate-500">No offers match your search or filters. Try clearing them.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((o) => {
          const open = openSlotCount(db, o.id);
          const mine = o.mentorId === currentMemberId;
          const fullyBooked = open === 0;
          return (
            <div key={o.id} className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm ${fullyBooked ? 'border-slate-200 opacity-70' : 'border-slate-200'}`}>
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-800">{o.category}</span>
                {fullyBooked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                    <Lock className="h-3 w-3" /> Fully Booked
                  </span>
                )}
              </div>
              <h2 className="mt-3 font-semibold leading-snug text-slate-900">{o.title}</h2>
              <p className="mt-0.5 text-sm text-slate-500">with {mentorName(db, o.mentorId)}{mine && ' (you)'}</p>
              <p className="mt-2 line-clamp-2 text-sm text-slate-600">{o.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {offerRating(db, o.id)}
                </span>
                <span>{o.level}</span>
                <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {o.durationMin} min</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {open} open slot{open === 1 ? '' : 's'}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-sm font-bold text-slate-900">{o.cost} credit{o.cost === 1 ? '' : 's'}</span>
                <button
                  disabled={fullyBooked || mine}
                  onClick={() => setBooking(o)}
                  title={mine ? 'This is your own offer' : fullyBooked ? 'No open slots' : undefined}
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors enabled:hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  {mine ? 'Your offer' : fullyBooked ? 'Fully Booked' : 'Book now'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {booking && <BookingModal offerId={booking.id} onClose={() => setBooking(null)} />}
    </main>
  );
}
