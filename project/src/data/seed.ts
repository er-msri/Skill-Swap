import { DB, Member, Offer, Slot, Tx, Booking } from '@/types';

function atDayHour(daysFromNow: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

export const seedMembers: Member[] = [
  { id: 'm1', name: 'Ava Chen', tagline: 'Frontend dev who loves teaching React' },
  { id: 'm2', name: 'Marcus Reed', tagline: 'Guitar player, 8 years of strumming' },
  { id: 'm3', name: 'Priya Nair', tagline: 'UX designer and sketching enthusiast' },
  { id: 'm4', name: 'Diego Silva', tagline: 'Spanish tutor and debate club coach' },
  { id: 'm5', name: 'Lena Kovacs', tagline: 'Yoga instructor and mindful study coach' },
  { id: 'm6', name: 'Sam Okafor', tagline: 'Data nerd, spreadsheets are my sport' },
];

type OfferSeed = Omit<Offer, 'id'>;

const offerSeeds: OfferSeed[] = [
  { mentorId: 'm1', title: 'React Basics: Build Your First Component', category: 'Coding', level: 'Beginner', durationMin: 60, cost: 3, seedRating: 4.8, description: 'Hands-on intro to React components, props and state.' },
  { mentorId: 'm1', title: 'CSS Layout Clinic: Flexbox & Grid', category: 'Coding', level: 'Intermediate', durationMin: 45, cost: 2, seedRating: 4.5, description: 'Fix your layout woes and build responsive pages with confidence.' },
  { mentorId: 'm2', title: 'Acoustic Guitar for Absolute Beginners', category: 'Music', level: 'Beginner', durationMin: 60, cost: 2, seedRating: 4.7, description: 'First chords, first strumming patterns, first song.' },
  { mentorId: 'm2', title: 'Fingerstyle Guitar: Next Steps', category: 'Music', level: 'Intermediate', durationMin: 60, cost: 4, seedRating: 4.6, description: 'Learn melody-plus-chord arrangements and dynamics.' },
  { mentorId: 'm3', title: 'UX Portfolio Review', category: 'Design', level: 'Intermediate', durationMin: 45, cost: 4, seedRating: 4.9, description: 'Honest, structured feedback on your case studies and presentation.' },
  { mentorId: 'm3', title: 'Sketching UI Ideas on Paper', category: 'Design', level: 'Beginner', durationMin: 30, cost: 1, seedRating: 4.4, description: 'Fast wireframing by hand so you can explore ideas quickly.' },
  { mentorId: 'm4', title: 'Conversational Spanish: Coffee-Chat Level', category: 'Languages', level: 'Beginner', durationMin: 45, cost: 2, seedRating: 4.8, description: 'Everyday phrases and pronunciation practice, zero pressure.' },
  { mentorId: 'm4', title: 'Public Speaking Bootcamp', category: 'Career', level: 'Intermediate', durationMin: 60, cost: 5, seedRating: 4.9, description: 'Structure a talk, control nerves, and deliver with impact.' },
  { mentorId: 'm5', title: 'Morning Yoga Flow for Desk Workers', category: 'Wellness', level: 'Beginner', durationMin: 30, cost: 1, seedRating: 4.7, description: 'Gentle flow that unlocks a stiff neck, back and shoulders.' },
  { mentorId: 'm5', title: 'Focus & Study Rituals That Stick', category: 'Wellness', level: 'Beginner', durationMin: 45, cost: 2, seedRating: 4.3, description: 'Build a personal routine that makes deep work automatic.' },
  { mentorId: 'm6', title: 'Excel Power Moves: Formulas & Pivot Tables', category: 'Career', level: 'Intermediate', durationMin: 60, cost: 3, seedRating: 4.6, description: 'Stop clicking around: learn the formulas pros actually use.' },
  { mentorId: 'm6', title: 'Intro to SQL for Data Analysis', category: 'Coding', level: 'Beginner', durationMin: 60, cost: 4, seedRating: 4.8, description: 'Query real data with SELECT, JOIN and GROUP BY from minute one.' },
  { mentorId: 'm3', title: 'Advanced Design Systems & Tokens', category: 'Design', level: 'Advanced', durationMin: 90, cost: 5, seedRating: 4.5, description: 'Scale a component library with tokens and documentation.' },
];

const slotDayHours: Record<string, number[]> = {
  // offer index -> [day offset, ...hours] pattern, generated below
};

export function buildSeedDB(currentMemberId = 'm1'): DB {
  const offers: Offer[] = offerSeeds.map((o, i) => ({ ...o, id: `o${i + 1}` }));
  const slots: Slot[] = [];
  offers.forEach((o, i) => {
    // Each offer gets 3-5 slots across the next 7 days; offers 3 and 12 end up fully booked.
    const pattern = [
      [1, 2, 4],
      [2, 3, 5],
      [1, 3, 4, 6],
      [2, 4, 5],
      [1, 2, 3, 5, 6],
      [], // fully booked: no open slots
      [1, 3, 6],
      [2, 3, 4, 5],
      [1, 2, 6],
      [3, 4, 5, 6],
      [1, 2, 4],
      [], // fully booked
      [1, 5, 6],
    ][i] as number[];
    const hours = [9, 11, 14, 16, 18, 19];
    pattern.forEach((day, j) => {
      slots.push({ id: `s${i + 1}-${j + 1}`, offerId: o.id, start: atDayHour(day, hours[j % hours.length]) });
    });
  });

  // Seed two completed + one cancelled booking so history looks real.
  const now = Date.now();
  const mkBooking = (
    id: string, offerId: string, slotId: string, learnerId: string,
    status: Booking['status'], cost: number, createdAt: number
  ): Booking => ({ id, offerId, slotId, learnerId, status, cost, createdAt: new Date(createdAt).toISOString() });

  const bookings: Booking[] = [
    mkBooking('BK-SEED01', 'o3', 's3-1', 'm1', 'Completed', 2, now - 6 * 86400000),
    mkBooking('BK-SEED02', 'o7', 's7-1', 'm1', 'Completed', 2, now - 4 * 86400000),
    mkBooking('BK-SEED03', 'o1', 's1-1', 'm2', 'Cancelled', 3, now - 3 * 86400000),
  ];
  // The completed seed bookings used past slots; repoint two extra past slots to them.
  const pastA: Slot = { id: 's3-past', offerId: 'o3', start: new Date(now - 5 * 86400000).toISOString() };
  const pastB: Slot = { id: 's7-past', offerId: 'o7', start: new Date(now - 3 * 86400000).toISOString() };
  bookings[0].slotId = pastA.id;
  bookings[1].slotId = pastB.id;
  slots.push(pastA, pastB);

  const transactions: Tx[] = [
    { id: 't1', memberId: 'm1', amount: -2, type: 'Booking', bookingId: 'BK-SEED01', date: pastA.start },
    { id: 't2', memberId: 'm2', amount: 2, type: 'Mentor Earning', bookingId: 'BK-SEED01', date: pastA.start },
    { id: 't3', memberId: 'm1', amount: -2, type: 'Booking', bookingId: 'BK-SEED02', date: pastB.start },
    { id: 't4', memberId: 'm4', amount: 2, type: 'Mentor Earning', bookingId: 'BK-SEED02', date: pastB.start },
    { id: 't5', memberId: 'm2', amount: -3, type: 'Booking', bookingId: 'BK-SEED03', date: new Date(now - 3 * 86400000).toISOString() },
    { id: 't6', memberId: 'm2', amount: 1, type: 'Refund', bookingId: 'BK-SEED03', date: new Date(now - 3 * 86400000 + 3600000).toISOString() },
    { id: 't7', memberId: 'm1', amount: 3, type: 'Mentor Earning', bookingId: 'BK-SEED03', date: new Date(now - 3 * 86400000 + 3600000).toISOString() },
  ];

  return { members: seedMembers, offers, slots, bookings, transactions, ratings: [], currentMemberId };
}

export { slotDayHours };
