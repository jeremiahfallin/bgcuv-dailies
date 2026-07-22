import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  createSeededRng,
  shuffleArray,
} from './connectionsEngine';
import { championConnectionsGame, extractChampionTraits, championTraitConfig } from './championConnections';
import { pokemonConnectionsGame, extractPokemonTraits, pokemonTraitConfig } from './pokemonConnections';
import { championData } from '@/data/champions';
import { pokemonData } from '@/data/pokemon';

describe('connectionsEngine', () => {
  describe('createSeededRng', () => {
    test('produces deterministic output for identical seeds', () => {
      const rng1 = createSeededRng('lolconnections-daily-2026-07-22');
      const rng2 = createSeededRng('lolconnections-daily-2026-07-22');

      const values1 = Array.from({ length: 5 }, () => rng1());
      const values2 = Array.from({ length: 5 }, () => rng2());

      assert.deepEqual(values1, values2);
    });

    test('produces different sequences for different seeds', () => {
      const rng1 = createSeededRng('seed-alpha');
      const rng2 = createSeededRng('seed-beta');

      assert.notEqual(rng1(), rng2());
    });

    test('outputs numbers in range [0, 1)', () => {
      const rng = createSeededRng('range-test-seed');
      for (let i = 0; i < 100; i++) {
        const val = rng();
        assert.ok(val >= 0 && val < 1, `Expected 0 <= ${val} < 1`);
      }
    });
  });

  describe('shuffleArray', () => {
    test('preserves all items without mutating the input array', () => {
      const input = [1, 2, 3, 4, 5];
      const copy = [...input];
      const rng = createSeededRng('shuffle-seed');

      const result = shuffleArray(input, rng);

      assert.deepEqual(input, copy, 'Original array should not be mutated');
      assert.equal(result.length, input.length);
      assert.deepEqual([...result].sort(), [...input].sort());
    });

    test('is deterministic given a seeded RNG', () => {
      const input = ['A', 'B', 'C', 'D', 'E', 'F'];
      const res1 = shuffleArray(input, createSeededRng('fixed-seed'));
      const res2 = shuffleArray(input, createSeededRng('fixed-seed'));

      assert.deepEqual(res1, res2);
    });
  });

  describe('Trait Extraction & Labeling', () => {
    test('extractChampionTraits flattens champion properties correctly', () => {
      const sampleChamp = championData.find((c) => c.name === 'Ahri')!;
      const traits = extractChampionTraits(sampleChamp);

      assert.ok(Array.isArray(traits.region));
      assert.ok(Array.isArray(traits.role));
      assert.ok(Array.isArray(traits.year));
      assert.equal(traits.region[0], sampleChamp.region);
      assert.equal(traits.year[0], String(sampleChamp.year));

      assert.equal(championTraitConfig.labelFor('region', 'Ionia'), 'Region: Ionia');
      assert.equal(championTraitConfig.labelFor('role', 'Mage'), 'Class: Mage');
      assert.equal(championTraitConfig.labelFor('year', '2011'), 'Released in 2011');
    });

    test('extractPokemonTraits flattens pokemon properties correctly', () => {
      const samplePoke = pokemonData.find((p) => p.name === 'Bulbasaur')!;
      const traits = extractPokemonTraits(samplePoke);

      assert.deepEqual(traits.type, ['grass', 'poison']);
      assert.deepEqual(traits.gen, ['1']);
      assert.deepEqual(traits.stage, ['1']);

      assert.equal(pokemonTraitConfig.labelFor('type', 'grass'), 'Type: Grass');
      assert.equal(pokemonTraitConfig.labelFor('gen', '1'), 'Generation 1');
      assert.equal(pokemonTraitConfig.labelFor('stage', '1'), 'Evolution Stage 1');
    });
  });

  describe('generateConnectionsPuzzle — League of Legends', () => {
    test('generates a valid 16-item, 4-group puzzle', () => {
      const rng = createSeededRng('test-lol-seed-123');
      const puzzle = championConnectionsGame.generate(rng);

      assert.ok(puzzle !== null, 'Puzzle generation should succeed');
      assert.equal(puzzle.groups.length, 4, 'Should contain 4 groups');
      assert.equal(puzzle.championIds.length, 16, 'Should contain 16 item IDs');

      // 16 unique item IDs
      const uniqueIds = new Set(puzzle.championIds);
      assert.equal(uniqueIds.size, 16, 'All 16 items on board must be unique');

      // Each group has exactly 4 items
      puzzle.groups.forEach((group, i) => {
        assert.equal(group.championIds.length, 4, `Group ${i} should have 4 items`);
        assert.equal(group.difficulty, i, `Group ${i} difficulty should match index ${i}`);
      });
    });

    test('produces identical puzzles for identical daily seeds', () => {
      const seed = 'lolconnections-daily-2026-07-22';
      const puzzleA = championConnectionsGame.generate(createSeededRng(seed));
      const puzzleB = championConnectionsGame.generate(createSeededRng(seed));

      assert.deepEqual(puzzleA, puzzleB);
    });
  });

  describe('generateConnectionsPuzzle — Pokémon', () => {
    test('generates a valid 16-item, 4-group puzzle', () => {
      const rng = createSeededRng('test-poke-seed-456');
      const puzzle = pokemonConnectionsGame.generate(rng);

      assert.ok(puzzle !== null, 'Puzzle generation should succeed');
      assert.equal(puzzle.groups.length, 4, 'Should contain 4 groups');
      assert.equal(puzzle.championIds.length, 16, 'Should contain 16 item IDs');

      const uniqueIds = new Set(puzzle.championIds);
      assert.equal(uniqueIds.size, 16, 'All 16 items on board must be unique');

      puzzle.groups.forEach((group, i) => {
        assert.equal(group.championIds.length, 4, `Group ${i} should have 4 items`);
        assert.equal(group.difficulty, i, `Group ${i} difficulty should match index ${i}`);
      });
    });

    test('produces identical puzzles for identical daily seeds', () => {
      const seed = 'pokeconnections-daily-2026-07-22';
      const puzzleA = pokemonConnectionsGame.generate(createSeededRng(seed));
      const puzzleB = pokemonConnectionsGame.generate(createSeededRng(seed));

      assert.deepEqual(puzzleA, puzzleB);
    });
  });
});
