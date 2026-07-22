import { pokemonData, type Pokemon } from '@/data/pokemon';
import {
  type ConnectionsGameConfig,
  type TraitConfig,
  generateConnectionsPuzzle,
} from './connectionsEngine';

function titleCase(value: string): string {
  return value
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/** Flattens a Pokémon record into categorizable string traits. */
export function extractPokemonTraits(pokemon: Pokemon): Record<string, string[]> {
  return {
    type: [pokemon.type1, pokemon.type2].filter(Boolean),
    gen: [String(pokemon.gen)],
    color: pokemon.color ? [pokemon.color] : [],
    // PokéAPI has no habitat data for Gen 4+, recorded as 'unknown'
    habitat: pokemon.habitat && pokemon.habitat !== 'unknown' ? [pokemon.habitat] : [],
    stage: [String(pokemon.stage)],
  };
}

export const pokemonTraitConfig: TraitConfig<Pokemon> = {
  // Order is stable on purpose: it feeds seeded generation, so reordering
  // would silently change every daily board.
  categories: ['type', 'gen', 'color', 'habitat', 'stage'],
  extractTraits: extractPokemonTraits,
  labelFor(category, value) {
    switch (category) {
      case 'type':
        return `Type: ${titleCase(value)}`;
      case 'gen':
        return `Generation ${value}`;
      case 'color':
        return `Color: ${titleCase(value)}`;
      case 'habitat':
        return `Habitat: ${titleCase(value)}`;
      default:
        return `Evolution Stage ${value}`;
    }
  },
  categoryDifficulty: {
    type: 0,
    gen: 1,
    color: 2,
    stage: 2,
    habitat: 3,
  },
};

const pokemonNames = new Map(pokemonData.map((p) => [p.id, p.name]));

export const pokemonConnectionsGame: ConnectionsGameConfig = {
  seedPrefix: 'pokeconnections',
  gameTitle: 'Poké Connections',
  shareUrl: 'https://bgcuv.bet/games/pokeconnections',
  loadingText: 'Opening the Pokédex...',
  victoryTitle: '🎉 Gotta Group ’Em All!',
  itemNoun: 'Pokémon',
  traitsSentence: 'type, generation, color, habitat, or evolution stage',
  generate: (rng) => generateConnectionsPuzzle(pokemonData, pokemonTraitConfig, rng),
  nameOf: (id) => pokemonNames.get(id) ?? id,
  // Ids are national dex numbers; sprites are vendored from PokeAPI/sprites
  imageOf: (id) => `/sprites/pokemon/${id}.png`,
};
