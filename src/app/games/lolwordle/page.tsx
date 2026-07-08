import type { Metadata } from 'next';
import { ChampionGame } from '@/components/ChampionGame';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'LoLWordle — Guess the Champion',
  description:
    'Guess the hidden League of Legends champion by comparing roles, resources, region, release year, range, difficulty, and core stats.',
};

export default function LolWordlePage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeText}>LoLWordle Match</span>
        </div>
        <h1 className={styles.title}>Guess the Champion</h1>
        <p className={styles.subtitle}>
          Use Roles, Resource types, Region, Release Year, Attack Range, Difficulty, and core ratings (Attack, Magic, Defense) comparisons to find the secret champion!
        </p>
      </header>

      <main className={styles.main}>
        {/* Visual guide legend pills */}
        <div className={styles.rulesSummary}>
          <div className={styles.rulePill}>
            <strong>Green:</strong> Exact match
          </div>
          <div className={styles.rulePill}>
            <strong>Yellow:</strong> Wrong slot role
          </div>
          <div className={styles.rulePill}>
            <strong>Gray:</strong> Mismatch
          </div>
          <div className={styles.rulePill}>
            <strong>⬆️ ⬇️:</strong> Target is higher/lower
          </div>
        </div>

        <div className={styles.gameWrapper}>
          <ChampionGame />
        </div>
      </main>
    </div>
  );
}
