import { DB, Level, Tx } from '@/types';

export const STARTING_CREDITS = 10;

export const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

export const CATEGORIES = ['Coding', 'Design', 'Languages', 'Music', 'Career', 'Wellness'];

export function balance(db: DB, memberId: string): number {
  return (
    STARTING_CREDITS +
    db.transactions.filter((t) => t.memberId === memberId).reduce((s, t) => s + t.amount, 0)
  );
}

export function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export function fmtDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function fmtDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function fmtAmount(n: number): string {
  return (n > 0 ? '+' : '') + n;
}

export function overlaps(aStart: string, aDurMin: number, bStart: string, bDurMin: number): boolean {
  const a = new Date(aStart).getTime();
  const b = new Date(bStart).getTime();
  return a < b + bDurMin * 60000 && b < a + aDurMin * 60000;
}

export function isSlotBooked(db: DB, slotId: string): boolean {
  return db.bookings.some((b) => b.slotId === slotId && b.status === 'Booked');
}

export function openSlotCount(db: DB, offerId: string): number {
  const now = Date.now();
  return db.slots.filter(
    (s) => s.offerId === offerId && new Date(s.start).getTime() > now && !isSlotBooked(db, s.id)
  ).length;
}

export function offerRating(db: DB, offerId: string): number {
  const offer = db.offers.find((o) => o.id === offerId);
  if (!offer) return 0;
  const rs = db.ratings.filter((r) => r.offerId === offerId);
  const total = offer.seedRating * 10 + rs.reduce((s, r) => s + r.stars, 0);
  const count = 10 + rs.length;
  return Math.round((total / count) * 10) / 10;
}

export function mentorName(db: DB, mentorId: string): string {
  return db.members.find((m) => m.id === mentorId)?.name ?? 'Unknown';
}

export function sessionTitle(db: DB, bookingId: string): string {
  const b = db.bookings.find((x) => x.id === bookingId);
  if (!b) return 'Unknown session';
  return db.offers.find((o) => o.id === b.offerId)?.title ?? 'Unknown session';
}

export function sortedTxs(db: DB, memberId: string): Tx[] {
  return db.transactions
    .filter((t) => t.memberId === memberId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
