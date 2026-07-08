'use client';

import dynamic from 'next/dynamic';
import styles from './ChampionGame.module.css';

// The board picks a random target champion, so it must render client-side only
// to keep the prerendered HTML deterministic.
const ChampionGameBoard = dynamic(() => import('./ChampionGameBoard'), {
  ssr: false,
  loading: () => (
    <div className={styles.loading}>
      <div className={styles.spinner}></div>
      <p>Loading Champions List...</p>
    </div>
  ),
});

export function ChampionGame() {
  return <ChampionGameBoard />;
}
