'use client';

import * as React from 'react';
import { Champion } from '@/data/champions';
import styles from './GuessedChampionRow.module.css';

interface GuessedChampionRowProps {
  guess: Champion;
  target: Champion;
}

export function GuessedChampionRow({ guess, target }: GuessedChampionRowProps) {
  // 1. Role 1 Comparison
  let role1State: 'correct' | 'partial' | 'incorrect' = 'incorrect';
  if (guess.role1 === target.role1) {
    role1State = 'correct';
  } else if (guess.role1 === target.role2) {
    role1State = 'partial';
  }

  // 2. Role 2 Comparison
  let role2State: 'correct' | 'partial' | 'incorrect' = 'incorrect';
  if (guess.role2 === target.role2) {
    role2State = 'correct'; // Also matches if both are "None"
  } else if (guess.role2 === target.role1 && guess.role2 !== 'None') {
    role2State = 'partial';
  }

  // 3. Resource Comparison
  const resourceCorrect = guess.resource === target.resource;

  // 3.5 Region Comparison
  const regionCorrect = guess.region === target.region;

  // 3.7 Release Date Comparison
  const dateCorrect = guess.releaseDate === target.releaseDate;
  const dateDirection = target.releaseDate > guess.releaseDate ? '⬆️' : target.releaseDate < guess.releaseDate ? '⬇️' : '';

  // 3.8 Release Patch Comparison
  const patchCorrect = guess.releasePatch === target.releasePatch;

  // 3.9 Voice Actor Comparison
  const voiceActorCorrect = guess.voiceActor.toLowerCase() === target.voiceActor.toLowerCase();

  // 3.10 Designer Comparison (Partial overlap support)
  const designersEqual = guess.designer.length === target.designer.length && guess.designer.every(d => target.designer.includes(d));
  const designersPartial = !designersEqual && guess.designer.some(d => target.designer.includes(d));

  // 4. Range Comparison
  const rangeCorrect = guess.range === target.range;
  const rangeDirection = target.range > guess.range ? '⬆️' : target.range < guess.range ? '⬇️' : '';

  // 5. Difficulty Comparison
  const difficultyCorrect = guess.difficulty === target.difficulty;
  const difficultyDirection = target.difficulty > guess.difficulty ? '⬆️' : target.difficulty < guess.difficulty ? '⬇️' : '';

  // 6. Attack Comparison
  const attackCorrect = guess.attack === target.attack;
  const attackDirection = target.attack > guess.attack ? '⬆️' : target.attack < guess.attack ? '⬇️' : '';

  // 7. Magic Comparison
  const magicCorrect = guess.magic === target.magic;
  const magicDirection = target.magic > guess.magic ? '⬆️' : target.magic < guess.magic ? '⬇️' : '';

  // 8. Defense Comparison
  const defenseCorrect = guess.defense === target.defense;
  const defenseDirection = target.defense > guess.defense ? '⬆️' : target.defense < guess.defense ? '⬇️' : '';

  return (
    <div className={styles.row}>
      {/* Name and Title Cell */}
      <div className={styles.cellName}>
        <span className={styles.nameLabel}>{guess.name}</span>
        <span className={styles.titleLabel}>{guess.title}</span>
      </div>

      {/* Role 1 Cell */}
      <div
        className={`${styles.cell} ${styles.roleCell} ${
          role1State === 'correct'
            ? styles.correct
            : role1State === 'partial'
            ? styles.partial
            : styles.incorrect
        }`}
        data-label="Role 1"
      >
        <span className={`${styles.roleBadge} ${styles[guess.role1.toLowerCase()]}`}>
          {guess.role1}
        </span>
      </div>

      {/* Role 2 Cell */}
      <div
        className={`${styles.cell} ${styles.roleCell} ${
          role2State === 'correct'
            ? styles.correct
            : role2State === 'partial'
            ? styles.partial
            : styles.incorrect
        }`}
        data-label="Role 2"
      >
        {guess.role2 !== 'None' ? (
          <span className={`${styles.roleBadge} ${styles[guess.role2.toLowerCase()]}`}>
            {guess.role2}
          </span>
        ) : (
          <span className={styles.noneBadge}>None</span>
        )}
      </div>

      {/* Resource Cell */}
      <div
        className={`${styles.cell} ${resourceCorrect ? styles.correct : styles.incorrect}`}
        data-label="Resource"
      >
        <span>{guess.resource || 'None'}</span>
      </div>

      {/* Region Cell */}
      <div
        className={`${styles.cell} ${regionCorrect ? styles.correct : styles.incorrect}`}
        data-label="Region"
      >
        <span>{guess.region}</span>
      </div>

      {/* Release Date Cell */}
      <div
        className={`${styles.cell} ${dateCorrect ? styles.correct : styles.incorrect}`}
        data-label="Released"
      >
        <span className={styles.dateText}>{guess.releaseDate}</span>
        {dateDirection && <span className={styles.arrow}>{dateDirection}</span>}
      </div>

      {/* Release Patch Cell */}
      <div
        className={`${styles.cell} ${patchCorrect ? styles.correct : styles.incorrect}`}
        data-label="Patch"
      >
        <span>{guess.releasePatch}</span>
      </div>

      {/* Voice Actor Cell */}
      <div
        className={`${styles.cell} ${voiceActorCorrect ? styles.correct : styles.incorrect}`}
        data-label="Voice Actor"
      >
        <span className={styles.actorText}>{guess.voiceActor}</span>
      </div>

      {/* Designer Cell */}
      <div
        className={`${styles.cell} ${
          designersEqual
            ? styles.correct
            : designersPartial
            ? styles.partial
            : styles.incorrect
        }`}
        data-label="Designer"
      >
        <span className={styles.designerText}>{guess.designer.join(', ')}</span>
      </div>

      {/* Range Cell */}
      <div
        className={`${styles.cell} ${rangeCorrect ? styles.correct : styles.incorrect}`}
        data-label="Range"
      >
        <span>{guess.range}</span>
        {rangeDirection && <span className={styles.arrow}>{rangeDirection}</span>}
      </div>

      {/* Difficulty Cell */}
      <div
        className={`${styles.cell} ${difficultyCorrect ? styles.correct : styles.incorrect}`}
        data-label="Difficulty"
      >
        <span>Diff: {guess.difficulty}</span>
        {difficultyDirection && <span className={styles.arrow}>{difficultyDirection}</span>}
      </div>

      {/* Attack Cell */}
      <div
        className={`${styles.cell} ${attackCorrect ? styles.correct : styles.incorrect}`}
        data-label="Attack"
      >
        <span>Atk: {guess.attack}</span>
        {attackDirection && <span className={styles.arrow}>{attackDirection}</span>}
      </div>

      {/* Magic Cell */}
      <div
        className={`${styles.cell} ${magicCorrect ? styles.correct : styles.incorrect}`}
        data-label="Magic"
      >
        <span>Mag: {guess.magic}</span>
        {magicDirection && <span className={styles.arrow}>{magicDirection}</span>}
      </div>

      {/* Defense Cell */}
      <div
        className={`${styles.cell} ${defenseCorrect ? styles.correct : styles.incorrect}`}
        data-label="Defense"
      >
        <span>Def: {guess.defense}</span>
        {defenseDirection && <span className={styles.arrow}>{defenseDirection}</span>}
      </div>
    </div>
  );
}
