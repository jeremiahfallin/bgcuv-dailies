import { championData, type Champion } from '@/data/champions';
import {
  type ConnectionsGameConfig,
  type TraitConfig,
  generateConnectionsPuzzle,
} from './connectionsEngine';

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
export function extractChampionTraits(champ: Champion): Record<string, string[]> {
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

export const championTraitConfig: TraitConfig<Champion> = {
  // Order is stable on purpose: it feeds seeded generation, so reordering
  // would silently change every daily board.
  categories: ['region', 'resource', 'role', 'year', 'designer', 'voiceActor'],
  extractTraits: extractChampionTraits,
  labelFor(category, value) {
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
      default:
        return `Voiced by ${value}`;
    }
  },
  categoryDifficulty: {
    role: 0,
    region: 1,
    resource: 1,
    year: 2,
    designer: 3,
    voiceActor: 3,
  },
};

const championNames = new Map(championData.map((c) => [c.id, c.name]));

export const championConnectionsGame: ConnectionsGameConfig = {
  seedPrefix: 'lolconnections',
  gameTitle: 'LoL Connections',
  shareUrl: 'https://bgcuv.bet/games/lolconnections',
  loadingText: 'Drafting the Roster...',
  victoryTitle: '🎉 Nexus Connected!',
  itemNoun: 'champions',
  traitsSentence: 'class, region, resource, release year, designer, or voice actor',
  generate: (rng) => generateConnectionsPuzzle(championData, championTraitConfig, rng),
  nameOf: (id) => championNames.get(id) ?? id,
};
