import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateQuestionPair,
  generateDailySequence,
  POKEMON_ATTRS,
  LOL_ATTRS,
} from './higherLowerEngine';
import { createSeededRng } from './connectionsEngine';

describe('higherLowerEngine', () => {
  describe('Attribute configurations', () => {
    test('contains expected numeric attributes for Pokémon and LoL', () => {
      assert.ok(POKEMON_ATTRS.some((a) => a.key === 'weight'));
      assert.ok(POKEMON_ATTRS.some((a) => a.key === 'height'));
      assert.ok(LOL_ATTRS.some((a) => a.key === 'range'));
      assert.ok(LOL_ATTRS.some((a) => a.key === 'attack'));
    });

    test('formatters generate clean string values', () => {
      const weightAttr = POKEMON_ATTRS.find((a) => a.key === 'weight')!;
      assert.equal(weightAttr.formatValue(950), '95.0 kg');

      const rangeAttr = LOL_ATTRS.find((a) => a.key === 'range')!;
      assert.equal(rangeAttr.formatValue(550), '550 units');
    });
  });

  describe('generateQuestionPair', () => {
    test('generates valid non-tied question pairs for Pokémon', () => {
      const rng = createSeededRng('test-hl-poke-seed');
      for (let i = 0; i < 20; i++) {
        const pair = generateQuestionPair('pokemon', rng);

        assert.equal(pair.dataset, 'pokemon');
        assert.notEqual(pair.itemA.id, pair.itemB.id, 'Item A and B must be distinct');
        assert.notEqual(pair.itemA.val, pair.itemB.val, 'Values must not be equal');

        if (pair.itemA.val > pair.itemB.val) {
          assert.equal(pair.answer, 'higher');
        } else {
          assert.equal(pair.answer, 'lower');
        }
      }
    });

    test('generates valid non-tied question pairs for LoL Champions', () => {
      const rng = createSeededRng('test-hl-lol-seed');
      for (let i = 0; i < 20; i++) {
        const pair = generateQuestionPair('lol', rng);

        assert.equal(pair.dataset, 'lol');
        assert.notEqual(pair.itemA.id, pair.itemB.id);
        assert.notEqual(pair.itemA.val, pair.itemB.val);

        if (pair.itemA.val > pair.itemB.val) {
          assert.equal(pair.answer, 'higher');
        } else {
          assert.equal(pair.answer, 'lower');
        }
      }
    });
  });

  describe('generateDailySequence', () => {
    test('produces 10 deterministic questions given identical seed', () => {
      const seed = 'higherlower-daily-2026-07-22';
      const seq1 = generateDailySequence('pokemon', seed);
      const seq2 = generateDailySequence('pokemon', seed);

      assert.equal(seq1.length, 10);
      assert.equal(seq2.length, 10);
      assert.deepEqual(seq1, seq2);
    });
  });
});
