import { pokemonData, type Pokemon } from '@/data/pokemon';
import { championData, type Champion } from '@/data/champions';
import { createSeededRng } from './connectionsEngine';

export type DatasetType = 'pokemon' | 'lol';

export interface NumericAttr {
  key: string;
  label: string;
  unit?: string;
  formatValue: (val: number) => string;
  getQuestion: (itemA: string, itemB: string) => string;
}

export interface QuestionPair {
  dataset: DatasetType;
  attrKey: string;
  attrLabel: string;
  questionText: string;
  itemA: {
    id: string;
    name: string;
    subtext: string;
    imageUrl?: string;
    val: number;
    formattedVal: string;
  };
  itemB: {
    id: string;
    name: string;
    subtext: string;
    imageUrl?: string;
    val: number;
    formattedVal: string;
  };
  answer: 'higher' | 'lower';
}

// Pokémon Attributes
export const POKEMON_ATTRS: NumericAttr[] = [
  {
    key: 'weight',
    label: 'Weight',
    unit: 'kg',
    formatValue: (val) => `${(val / 10).toFixed(1)} kg`,
    getQuestion: (a, b) => `Is ${a} heavier than ${b}?`,
  },
  {
    key: 'height',
    label: 'Height',
    unit: 'm',
    formatValue: (val) => `${(val / 10).toFixed(1)} m`,
    getQuestion: (a, b) => `Is ${a} taller than ${b}?`,
  },
  {
    key: 'gen',
    label: 'Generation',
    formatValue: (val) => `Gen ${val}`,
    getQuestion: (a, b) => `Was ${a} introduced in a later Generation than ${b}?`,
  },
  {
    key: 'stage',
    label: 'Evolution Stage',
    formatValue: (val) => `Stage ${val}`,
    getQuestion: (a, b) => `Is ${a} at a higher Evolution Stage than ${b}?`,
  },
];

// LoL Attributes
export const LOL_ATTRS: NumericAttr[] = [
  {
    key: 'range',
    label: 'Attack Range',
    unit: 'units',
    formatValue: (val) => `${val} units`,
    getQuestion: (a, b) => `Does ${a} have a higher Attack Range than ${b}?`,
  },
  {
    key: 'attack',
    label: 'Attack Power',
    formatValue: (val) => `${val} / 10`,
    getQuestion: (a, b) => `Does ${a} have higher Attack Power than ${b}?`,
  },
  {
    key: 'magic',
    label: 'Magic Rating',
    formatValue: (val) => `${val} / 10`,
    getQuestion: (a, b) => `Does ${a} have a higher Magic Rating than ${b}?`,
  },
  {
    key: 'defense',
    label: 'Defense Rating',
    formatValue: (val) => `${val} / 10`,
    getQuestion: (a, b) => `Does ${a} have a higher Defense Rating than ${b}?`,
  },
  {
    key: 'difficulty',
    label: 'Difficulty Rating',
    formatValue: (val) => `${val} / 10`,
    getQuestion: (a, b) => `Is ${a} harder to play than ${b}?`,
  },
  {
    key: 'year',
    label: 'Release Year',
    formatValue: (val) => `${val}`,
    getQuestion: (a, b) => `Was ${a} released after ${b}?`,
  },
];

export function getItemValue(item: Record<string, unknown>, key: string): number {
  return Number(item[key] ?? 0);
}

/** Generate a single valid QuestionPair with non-equal values. */
export function generateQuestionPair(
  dataset: DatasetType,
  rng: () => number
): QuestionPair {
  const attrs = dataset === 'pokemon' ? POKEMON_ATTRS : LOL_ATTRS;
  const items = dataset === 'pokemon' ? pokemonData : championData;

  for (let attempt = 0; attempt < 500; attempt++) {
    const attr = attrs[Math.floor(rng() * attrs.length)];
    const itemAObj = items[Math.floor(rng() * items.length)] as unknown as Record<string, unknown>;
    const itemBObj = items[Math.floor(rng() * items.length)] as unknown as Record<string, unknown>;

    const idA = String(itemAObj.id ?? '');
    const idB = String(itemBObj.id ?? '');

    if (idA === idB) continue;

    const valA = getItemValue(itemAObj, attr.key);
    const valB = getItemValue(itemBObj, attr.key);

    if (valA === valB) continue; // Must be strictly higher or lower

    const nameA = String(itemAObj.name ?? '');
    const nameB = String(itemBObj.name ?? '');

    const subtextA =
      dataset === 'pokemon'
        ? `Gen ${(itemAObj as unknown as Pokemon).gen} · ${(itemAObj as unknown as Pokemon).type1}`
        : `${(itemAObj as unknown as Champion).title} · ${(itemAObj as unknown as Champion).region}`;

    const subtextB =
      dataset === 'pokemon'
        ? `Gen ${(itemBObj as unknown as Pokemon).gen} · ${(itemBObj as unknown as Pokemon).type1}`
        : `${(itemBObj as unknown as Champion).title} · ${(itemBObj as unknown as Champion).region}`;

    const imageUrlA =
      dataset === 'pokemon' ? `/sprites/pokemon/${idA}.png` : undefined;
    const imageUrlB =
      dataset === 'pokemon' ? `/sprites/pokemon/${idB}.png` : undefined;

    return {
      dataset,
      attrKey: attr.key,
      attrLabel: attr.label,
      questionText: attr.getQuestion(nameA, nameB),
      itemA: {
        id: idA,
        name: nameA,
        subtext: subtextA,
        imageUrl: imageUrlA,
        val: valA,
        formattedVal: attr.formatValue(valA),
      },
      itemB: {
        id: idB,
        name: nameB,
        subtext: subtextB,
        imageUrl: imageUrlB,
        val: valB,
        formattedVal: attr.formatValue(valB),
      },
      answer: valA > valB ? 'higher' : 'lower',
    };
  }

  // Fallback fallback if loop somehow finishes
  throw new Error('Failed to generate valid Higher/Lower pair');
}

/** Generate a sequence of 10 daily seeded question pairs. */
export function generateDailySequence(
  dataset: DatasetType,
  seed: string
): QuestionPair[] {
  const rng = createSeededRng(seed);
  const sequence: QuestionPair[] = [];
  for (let i = 0; i < 10; i++) {
    sequence.push(generateQuestionPair(dataset, rng));
  }
  return sequence;
}
