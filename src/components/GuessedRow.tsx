'use client';

import * as React from 'react';
import { Pokemon } from '@/data/pokemon';
import styles from './GuessedRow.module.css';

interface GuessedRowProps {
  guess: Pokemon;
  target: Pokemon;
}

export function GuessedRow({ guess, target }: GuessedRowProps) {
  // 1. Generation Comparison
  const genCorrect = guess.gen === target.gen;
  const genDirection = target.gen > guess.gen ? '⬆️' : target.gen < guess.gen ? '⬇️' : '';

  // 2. Type 1 Comparison
  // Green if same slot. Yellow if matches type 2 of target. Gray otherwise.
  let type1State: 'correct' | 'partial' | 'incorrect' = 'incorrect';
  if (guess.type1 === target.type1) {
    type1State = 'correct';
  } else if (guess.type1 === target.type2) {
    type1State = 'partial';
  }

  // 3. Type 2 Comparison
  let type2State: 'correct' | 'partial' | 'incorrect' = 'incorrect';
  if (guess.type2 === target.type2) {
    type2State = 'correct'; // Also triggers if both are empty ""
  } else if (guess.type2 === target.type1 && guess.type2 !== '') {
    type2State = 'partial';
  }

  // 4. Height Comparison
  const heightCorrect = guess.height === target.height;
  const heightDirection = target.height > guess.height ? '⬆️' : target.height < guess.height ? '⬇️' : '';

  // 5. Weight Comparison
  const weightCorrect = guess.weight === target.weight;
  const weightDirection = target.weight > guess.weight ? '⬆️' : target.weight < guess.weight ? '⬇️' : '';

  // 6. Stage Comparison
  const stageCorrect = guess.stage === target.stage;
  const stageDirection = target.stage > guess.stage ? '⬆️' : target.stage < guess.stage ? '⬇️' : '';

  // 7. Fully Evolved Comparison
  const fullyEvolvedCorrect = guess.fullyEvolved === target.fullyEvolved;

  // 8. Color Comparison
  const colorCorrect = guess.color === target.color;

  // 9. Habitat Comparison
  const habitatCorrect = guess.habitat === target.habitat;

  // Display formats
  const formatHeight = (h: number) => `${h / 10} m`;
  const formatWeight = (w: number) => `${w / 10} kg`;
  const formatText = (text: string) => text.replace('-', ' ').replace(/\b\w/g, c => c.toUpperCase());

  return (
    <div className={styles.row}>
      {/* Pokemon Name Cell */}
      <div className={styles.cellName}>
        <span className={styles.idLabel}>#{guess.id.padStart(3, '0')}</span>
        <span className={styles.nameLabel}>{guess.name}</span>
      </div>

      {/* Generation Cell */}
      <div
        className={`${styles.cell} ${genCorrect ? styles.correct : styles.incorrect}`}
        data-label="Gen"
      >
        <span>Gen {guess.gen}</span>
        {genDirection && <span className={styles.arrow}>{genDirection}</span>}
      </div>

      {/* Type 1 Cell */}
      <div
        className={`${styles.cell} ${styles.typeCell} ${
          type1State === 'correct'
            ? styles.correct
            : type1State === 'partial'
            ? styles.partial
            : styles.incorrect
        }`}
        data-label="Type 1"
      >
        <span className={`${styles.typeBadge} ${styles[guess.type1]}`}>
          {guess.type1}
        </span>
      </div>

      {/* Type 2 Cell */}
      <div
        className={`${styles.cell} ${styles.typeCell} ${
          type2State === 'correct'
            ? styles.correct
            : type2State === 'partial'
            ? styles.partial
            : styles.incorrect
        }`}
        data-label="Type 2"
      >
        {guess.type2 ? (
          <span className={`${styles.typeBadge} ${styles[guess.type2]}`}>
            {guess.type2}
          </span>
        ) : (
          <span className={styles.noneBadge}>None</span>
        )}
      </div>

      {/* Height Cell */}
      <div
        className={`${styles.cell} ${heightCorrect ? styles.correct : styles.incorrect}`}
        data-label="Height"
      >
        <span>{formatHeight(guess.height)}</span>
        {heightDirection && <span className={styles.arrow}>{heightDirection}</span>}
      </div>

      {/* Weight Cell */}
      <div
        className={`${styles.cell} ${weightCorrect ? styles.correct : styles.incorrect}`}
        data-label="Weight"
      >
        <span>{formatWeight(guess.weight)}</span>
        {weightDirection && <span className={styles.arrow}>{weightDirection}</span>}
      </div>

      {/* Stage Cell */}
      <div
        className={`${styles.cell} ${stageCorrect ? styles.correct : styles.incorrect}`}
        data-label="Stage"
      >
        <span>Stage {guess.stage}</span>
        {stageDirection && <span className={styles.arrow}>{stageDirection}</span>}
      </div>

      {/* Fully Evolved Cell */}
      <div
        className={`${styles.cell} ${fullyEvolvedCorrect ? styles.correct : styles.incorrect}`}
        data-label="Fully Evolved"
      >
        <span>{guess.fullyEvolved ? 'Fully Evolved' : 'Can Evolve'}</span>
      </div>

      {/* Color Cell */}
      <div
        className={`${styles.cell} ${colorCorrect ? styles.correct : styles.incorrect}`}
        data-label="Color"
      >
        <span>{formatText(guess.color)}</span>
      </div>

      {/* Habitat Cell */}
      <div
        className={`${styles.cell} ${habitatCorrect ? styles.correct : styles.incorrect}`}
        data-label="Habitat"
      >
        <span>{formatText(guess.habitat)}</span>
      </div>
    </div>
  );
}
