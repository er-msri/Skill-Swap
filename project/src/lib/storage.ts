import { DB } from '@/types';
import { buildSeedDB } from '@/data/seed';

const KEY = 'skillswap-db-v1';

export function loadDB(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return buildSeedDB();
    const parsed = JSON.parse(raw) as DB;
    const seed = buildSeedDB();
    if (!Array.isArray(parsed.members) || !Array.isArray(parsed.offers)) return buildSeedDB();
    // members list always comes from seed so the switcher is stable
    return { ...seed, ...parsed, members: seed.members };
  } catch {
    return buildSeedDB();
  }
}

export function saveDB(db: DB): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // storage full or blocked: app still works in memory for this visit
  }
}

export function resetDB(): DB {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  return buildSeedDB();
}
