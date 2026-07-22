'use client';

import dynamic from 'next/dynamic';
import styles from './ConnectionsGame.module.css';

// The board's puzzle seed depends on the player's current date (daily mode) or
// randomness (practice mode), so it must render client-side only to keep the
// prerendered HTML deterministic.
const PokemonConnectionsBoard = dynamic(() => import('./PokemonConnectionsBoard'), {
  ssr: false,
  loading: () => (
    <div className={styles.loading}>
      <div className={styles.spinner}></div>
      <p>Opening the Pokédex...</p>
    </div>
  ),
});

export function PokemonConnections() {
  return <PokemonConnectionsBoard />;
}
