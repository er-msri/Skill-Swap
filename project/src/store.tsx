import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ActionResult, DB, OfferInput } from '@/types';
import { loadDB, saveDB, resetDB } from '@/lib/storage';
import {
  balance as calcBalance, genId, isSlotBooked, overlaps, sortedTxs,
} from '@/lib/utils';

interface Store {
  db: DB;
  currentMemberId: string;
  setCurrentMemberId: (id: string) => void;
  reset: () => void;
  balance: (memberId: string) => number;
  transactionsFor: (memberId: string) => ReturnType<typeof sortedTxs>;
  book: (offerId: string, slotId: string) => ActionResult;
  cancel: (bookingId: string) => ActionResult;
  rate: (bookingId: string, stars: number) => ActionResult;
  complete: (bookingId: string) => ActionResult;
  createOffer: (input: OfferInput) => ActionResult;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => loadDB());

  useEffect(() => {
    saveDB(db);
  }, [db]);

  const store = useMemo<Store>(() => {
    const err = (message: string): ActionResult => ({ ok: false, message });

    const update = (fn: (draft: DB) => ActionResult): ActionResult => {
      let result: ActionResult = err('Something went wrong.');
      setDb((prev) => {
        const draft: DB = JSON.parse(JSON.stringify(prev));
        result = fn(draft);
        if (result.ok) return draft;
        return prev;
      });
      return result;
    };

    const pushTx = (draft: DB, memberId: string, amount: number, type: 'Booking' | 'Refund' | 'Mentor Earning', bookingId: string) => {
      draft.transactions.push({
        id: genId('tx'), memberId, amount, type, bookingId, date: new Date().toISOString(),
      });
    };

    return {
      db,
      currentMemberId: db.currentMemberId,
      setCurrentMemberId: (id: string) => setDb((p) => ({ ...p, currentMemberId: id })),
      reset: () => setDb(resetDB()),
      balance: (memberId: string) => calcBalance(db, memberId),
      transactionsFor: (memberId: string) => sortedTxs(db, memberId),

      book: (offerId: string, slotId: string) =>
        update((draft) => {
          const offer = draft.offers.find((o) => o.id === offerId);
          const slot = draft.slots.find((s) => s.id === slotId && s.offerId === offerId);
          const learnerId = draft.currentMemberId;
          if (!offer || !slot) return err('This offer or time slot no longer exists.');
          if (offer.mentorId === learnerId) return err('You cannot book your own offer.');
          const now = Date.now();
          const start = new Date(slot.start).getTime();
          if (start <= now) return err('That time slot has already passed.');
          if (isSlotBooked(draft, slotId)) return err('Sorry, that slot was just taken by another learner.');
          const myActive = draft.bookings.filter((b) => b.learnerId === learnerId && b.status === 'Booked');
          if (myActive.some((b) => b.slotId === slotId)) return err('You have already booked this slot.');
          if (myActive.length >= 3)
            return err('You already have 3 active bookings. Cancel one before booking another.');
          const dur = offer.durationMin;
          for (const b of myActive) {
            const other = draft.slots.find((s) => s.id === b.slotId);
            const otherOffer = other && draft.offers.find((o) => o.id === b.offerId);
            if (other && otherOffer && overlaps(slot.start, dur, other.start, otherOffer.durationMin))
              return err(`This overlaps with your booked session "${otherOffer.title}".`);
          }
          if (calcBalance(draft, learnerId) < offer.cost)
            return err(`Not enough credits. This session costs ${offer.cost} but you have ${calcBalance(draft, learnerId)}.`);
          const bookingId = genId('BK');
          draft.bookings.push({
            id: bookingId, offerId, slotId, learnerId, status: 'Booked',
            cost: offer.cost, createdAt: new Date().toISOString(),
          });
          pushTx(draft, learnerId, -offer.cost, 'Booking', bookingId);
          return { ok: true, message: `Booked! ${offer.cost} credits taken. Booking ID: ${bookingId}`, bookingId };
        }),

      cancel: (bookingId: string) =>
        update((draft) => {
          const b = draft.bookings.find((x) => x.id === bookingId);
          if (!b) return err('Booking not found.');
          if (b.learnerId !== draft.currentMemberId) return err('You can only cancel your own sessions.');
          if (b.status !== 'Booked') return err('Only sessions with status Booked can be cancelled.');
          const slot = draft.slots.find((s) => s.id === b.slotId);
          if (!slot) return err('Session time not found.');
          const hoursUntil = (new Date(slot.start).getTime() - Date.now()) / 3600000;
          if (hoursUntil <= 0) return err('This session has already started and can no longer be cancelled.');
          let refund: number;
          if (hoursUntil >= 2) {
            refund = b.cost;
          } else {
            refund = Math.floor(b.cost / 2);
          }
          b.status = 'Cancelled';
          if (refund > 0) pushTx(draft, b.learnerId, refund, 'Refund', b.id);
          return {
            ok: true,
            message:
              refund === b.cost
                ? `Cancelled more than 2 hours ahead. Full refund of ${refund} credit${refund === 1 ? '' : 's'}.`
                : refund > 0
                  ? `Cancelled less than 2 hours ahead. Half refund of ${refund} credit${refund === 1 ? '' : 's'}.`
                  : 'Cancelled less than 2 hours ahead. Refund rounds down to 0 credits.',
          };
        }),

      rate: (bookingId: string, stars: number) =>
        update((draft) => {
          if (!Number.isInteger(stars) || stars < 1 || stars > 5) return err('Rating must be between 1 and 5 stars.');
          const b = draft.bookings.find((x) => x.id === bookingId);
          if (!b) return err('Booking not found.');
          if (b.learnerId !== draft.currentMemberId) return err('You can only rate your own sessions.');
          if (b.status !== 'Completed') return err('You can only rate completed sessions.');
          if (draft.ratings.some((r) => r.bookingId === bookingId)) return err('You already rated this session.');
          draft.ratings.push({
            id: genId('r'), bookingId, offerId: b.offerId, learnerId: b.learnerId, stars,
          });
          return { ok: true, message: `Thanks! You rated this session ${stars} star${stars === 1 ? '' : 's'}.` };
        }),

      complete: (bookingId: string) =>
        update((draft) => {
          const b = draft.bookings.find((x) => x.id === bookingId);
          if (!b) return err('Booking not found.');
          const offer = draft.offers.find((o) => o.id === b.offerId);
          if (!offer || offer.mentorId !== draft.currentMemberId)
            return err('You can only complete sessions for your own offers.');
          if (b.status === 'Cancelled') return err('A cancelled session can never be completed.');
          if (b.status !== 'Booked') return err('Only booked sessions can be marked completed.');
          const slot = draft.slots.find((s) => s.id === b.slotId);
          if (!slot) return err('Session time not found.');
          if (new Date(slot.start).getTime() > Date.now())
            return err('You can mark a session completed only after its start time.');
          b.status = 'Completed';
          pushTx(draft, offer.mentorId, b.cost, 'Mentor Earning', b.id);
          return { ok: true, message: `Session completed. ${b.cost} credit${b.cost === 1 ? '' : 's'} added to your wallet.` };
        }),

      createOffer: (input: OfferInput) =>
        update((draft) => {
          const mentorId = draft.currentMemberId;
          const title = input.title.trim();
          if (!title) return err('Please enter a skill title.');
          if (title.length > 80) return err('Title is too long (max 80 characters).');
          if (!input.category) return err('Please choose a category.');
          if (!input.level) return err('Please choose a level.');
          if (!Number.isInteger(input.durationMin) || input.durationMin < 15 || input.durationMin > 180)
            return err('Duration must be between 15 and 180 minutes.');
          if (!Number.isInteger(input.cost) || input.cost < 1 || input.cost > 5)
            return err('Credit cost must be a whole number from 1 to 5.');
          const validSlots = input.slotISOs.filter((s) => new Date(s).getTime() > Date.now());
          if (validSlots.length === 0)
            return err('Add at least one time slot in the future.');
          if (draft.offers.some((o) => o.mentorId === mentorId && o.title.toLowerCase() === title.toLowerCase()))
            return err('You already have an offer with this title.');
          const offerId = genId('o');
          draft.offers.push({
            id: offerId, mentorId, title, category: input.category, level: input.level,
            durationMin: input.durationMin, cost: input.cost, seedRating: 0, description: input.description?.trim() || 'New skill offer.',
          });
          validSlots.forEach((start) => {
            draft.slots.push({ id: genId('s'), offerId, start });
          });
          return { ok: true, message: 'Offer created and listed in the Marketplace.' };
        }),
    };
  }, [db]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside StoreProvider');
  return s;
}
