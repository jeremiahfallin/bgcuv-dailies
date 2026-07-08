import type { Champion } from '@/data/champions';

export type TraitCategory =
  | 'region'
  | 'resource'
  | 'role'
  | 'year'
  | 'designer'
  | 'voiceActor';

export interface ConnectionsGroup {
  category: TraitCategory;
  value: string;
  label: string;
  /** 0 (easiest, yellow) → 3 (hardest, purple). Doubles as the display color index. */
  difficulty: number;
  championIds: string[];
}

export interface ConnectionsPuzzle {
  /** The four groups, sorted easiest → hardest. */
  groups: ConnectionsGroup[];
  /** All 16 champion ids on the board. */
  championIds: string[];
}

/** Mulberry32-style PRNG seeded from a string, shared by daily and practice modes. */
export function createSeededRng(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle into a new array using the provided RNG. */
export function shuffleArray<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

const NON_IDENTIFYING_VOICE_ACTORS = new Set([
  'Withheld',
  'None',
  'Unknown',
  '',
  'Riot sound designer',
  'Riot sound designers',
  'Artificially created',
  'Withheld / None',
]);

/** Flattens a champion record into categorizable string traits. */
export function extractTraits(champ: Champion): Record<TraitCategory, string[]> {
  const roles = [champ.role1, champ.role2].filter((r) => r && r !== 'None');
  const designers = (champ.designer || []).filter((d) => d && d !== 'None');
  const voiceActors =
    champ.voiceActor && !NON_IDENTIFYING_VOICE_ACTORS.has(champ.voiceActor)
      ? [champ.voiceActor]
      : [];

  return {
    region: champ.region ? [champ.region] : [],
    resource: champ.resource ? [champ.resource] : [],
    role: roles,
    year: [String(champ.year)],
    designer: designers,
    voiceActor: voiceActors,
  };
}

const TRAIT_CATEGORIES: TraitCategory[] = [
  'region',
  'resource',
  'role',
  'year',
  'designer',
  'voiceActor',
];

/** Lower = easier to spot. Used to order groups yellow → purple. */
const CATEGORY_DIFFICULTY: Record<TraitCategory, number> = {
  role: 0,
  region: 1,
  resource: 1,
  year: 2,
  designer: 3,
  voiceActor: 3,
};

function labelFor(category: TraitCategory, value: string): string {
  switch (category) {
    case 'region':
      return `Region: ${value}`;
    case 'resource':
      return value === 'None' ? 'No resource bar' : `Resource: ${value}`;
    case 'role':
      return `Class: ${value}`;
    case 'year':
      return `Released in ${value}`;
    case 'designer':
      return `Designed by ${value}`;
    case 'voiceActor':
      return `Voiced by ${value}`;
  }
}

interface TraitPool {
  category: TraitCategory;
  value: string;
  ids: string[];
}

/** At most this many of the four groups may come from the same trait category. */
const MAX_GROUPS_PER_CATEGORY = 2;

/**
 * Traits held by more than this fraction of the roster (e.g. "uses Mana") make
 * dull, near-infeasible groups and are excluded outright.
 */
const MAX_POOL_FRACTION = 0.4;

/**
 * Generates a Connections board: 16 champions in 4 hidden groups of 4, where each
 * group shares one trait that NONE of the other 12 champions on the board have.
 *
 * Two guarantees make the solution unambiguous:
 * 1. Every selected champion matches exactly one of the four chosen traits, so a
 *    group's trait never bleeds into the rest of the board.
 * 2. Boards are rejected if any OTHER trait is shared by exactly 4 board champions
 *    (unless those 4 are precisely one of the intended groups) — such a trait would
 *    be indistinguishable from a real group. Traits shared by 5+ board champions
 *    are kept: they can't be a group of four, so they work as fair red herrings.
 */
export function generateConnectionsPuzzle(
  dataset: Champion[],
  rng: () => number
): ConnectionsPuzzle | null {
  const champTraits = new Map<string, Record<TraitCategory, string[]>>();
  for (const c of dataset) {
    champTraits.set(c.id, extractTraits(c));
  }

  // Index every (category, value) pair to the champions that have it.
  const poolMap = new Map<string, TraitPool>();
  for (const c of dataset) {
    const traits = champTraits.get(c.id)!;
    for (const category of TRAIT_CATEGORIES) {
      for (const value of traits[category]) {
        const key = `${category}::${value}`;
        let pool = poolMap.get(key);
        if (!pool) {
          pool = { category, value, ids: [] };
          poolMap.set(key, pool);
        }
        pool.ids.push(c.id);
      }
    }
  }

  const maxPoolSize = Math.floor(dataset.length * MAX_POOL_FRACTION);
  const candidatePools = [...poolMap.values()].filter(
    (p) => p.ids.length >= 4 && p.ids.length <= maxPoolSize
  );
  if (candidatePools.length < 4) return null;

  // Group candidates by category and draw the category first, so plentiful
  // categories (e.g. designers) don't dominate every board.
  const poolsByCategory = new Map<TraitCategory, TraitPool[]>();
  for (const pool of candidatePools) {
    poolsByCategory.set(pool.category, [...(poolsByCategory.get(pool.category) ?? []), pool]);
  }
  const availableCategories = [...poolsByCategory.keys()];

  const hasTrait = (id: string, pool: TraitPool) =>
    champTraits.get(id)![pool.category].includes(pool.value);

  for (let attempt = 0; attempt < 5000; attempt++) {
    // Pick 4 distinct traits, capped per category for variety.
    const picked: TraitPool[] = [];
    const categoryCounts: Partial<Record<TraitCategory, number>> = {};
    let pickFailed = false;
    for (let tries = 0; picked.length < 4; tries++) {
      if (tries > 80) {
        pickFailed = true;
        break;
      }
      const category =
        availableCategories[Math.floor(rng() * availableCategories.length)];
      if ((categoryCounts[category] ?? 0) >= MAX_GROUPS_PER_CATEGORY) continue;
      const pools = poolsByCategory.get(category)!;
      const pool = pools[Math.floor(rng() * pools.length)];
      if (picked.includes(pool)) continue;
      picked.push(pool);
      categoryCounts[category] = (categoryCounts[category] ?? 0) + 1;
    }
    if (pickFailed) continue;

    // A champion is eligible for a group only if it matches exactly one chosen trait.
    const eligible: string[][] = picked.map(() => []);
    for (const c of dataset) {
      let matchIndex = -1;
      let matchCount = 0;
      for (let i = 0; i < picked.length; i++) {
        if (hasTrait(c.id, picked[i])) {
          matchIndex = i;
          matchCount++;
        }
      }
      if (matchCount === 1) {
        eligible[matchIndex].push(c.id);
      }
    }
    if (eligible.some((ids) => ids.length < 4)) continue;

    const groupMembers = eligible.map((ids) => shuffleArray(ids, rng).slice(0, 4));
    const boardIds = groupMembers.flat();
    const boardSet = new Set(boardIds);
    const intendedGroupKeys = new Set(
      groupMembers.map((ids) => [...ids].sort().join('|'))
    );

    // Reject ambiguous boards (see doc comment above).
    let ambiguous = false;
    for (const pool of poolMap.values()) {
      if (picked.includes(pool)) continue;
      const onBoard = pool.ids.filter((id) => boardSet.has(id));
      if (onBoard.length === 4 && !intendedGroupKeys.has([...onBoard].sort().join('|'))) {
        ambiguous = true;
        break;
      }
    }
    if (ambiguous) continue;

    const groups: ConnectionsGroup[] = picked.map((pool, i) => ({
      category: pool.category,
      value: pool.value,
      label: labelFor(pool.category, pool.value),
      difficulty: 0,
      championIds: groupMembers[i],
    }));

    // Order easiest → hardest: category difficulty first, then bigger roster pools
    // (more famous traits) count as easier.
    const poolSize = new Map(groups.map((g, i) => [g, picked[i].ids.length]));
    groups.sort(
      (a, b) =>
        CATEGORY_DIFFICULTY[a.category] - CATEGORY_DIFFICULTY[b.category] ||
        poolSize.get(b)! - poolSize.get(a)!
    );
    groups.forEach((g, i) => {
      g.difficulty = i;
    });

    return { groups, championIds: groups.flatMap((g) => g.championIds) };
  }

  return null;
}
