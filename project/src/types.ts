export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export type BookingStatus = 'Booked' | 'Cancelled' | 'Completed';

export type TxType = 'Booking' | 'Refund' | 'Mentor Earning';

export interface Member {
  id: string;
  name: string;
  tagline: string;
}

export interface Offer {
  id: string;
  mentorId: string;
  title: string;
  category: string;
  level: Level;
  durationMin: number;
  cost: number;
  seedRating: number;
  description: string;
}

export interface Slot {
  id: string;
  offerId: string;
  start: string; // ISO
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  status: BookingStatus;
  cost: number;
  createdAt: string;
}

export interface Tx {
  id: string;
  memberId: string;
  amount: number; // negative = spent, positive = received
  type: TxType;
  bookingId: string;
  date: string; // ISO
}

export interface Rating {
  id: string;
  bookingId: string;
  offerId: string;
  learnerId: string;
  stars: number; // 1..5
}

export interface DB {
  members: Member[];
  offers: Offer[];
  slots: Slot[];
  bookings: Booking[];
  transactions: Tx[];
  ratings: Rating[];
  currentMemberId: string;
}

export interface OfferInput {
  title: string;
  category: string;
  level: Level;
  durationMin: number;
  cost: number;
  slotISOs: string[];
  description?: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  bookingId?: string;
}

export type View = 'landing' | 'marketplace' | 'wallet' | 'sessions' | 'mentor';
