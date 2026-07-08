import type { Metadata } from 'next';
import { PokemonGame } from '@/components/PokemonGame';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'PokéWordle — Guess the Pokémon',
  description:
    'A Wordle-style guessing game covering all 1,025 Pokémon from Generations 1 to 9. Compare types, generation, size, evolution stage, and habitat.',
};

export default function PokeWordlePage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeText}>PokéWordle Match</span>
        </div>
        <h1 className={styles.title}>Guess the Pokémon</h1>
        <p className={styles.subtitle}>
          Use Generation, Type slots, Height, Weight, Evolution Stage, Fully Evolved status, Color, and Habitat comparisons to find the target!
        </p>
      </header>

      <main className={styles.main}>
        {/* Visual guide legend pills */}
        <div className={styles.rulesSummary}>
          <div className={styles.rulePill}>
            <strong>Green:</strong> Exact match
          </div>
          <div className={styles.rulePill}>
            <strong>Yellow:</strong> Wrong slot type
          </div>
          <div className={styles.rulePill}>
            <strong>Gray:</strong> Mismatch
          </div>
          <div className={styles.rulePill}>
            <strong>⬆️ ⬇️:</strong> Target is higher/lower
          </div>
        </div>

        <div className={styles.gameWrapper}>
          <PokemonGame />
        </div>
      </main>
    </div>
  );
}
