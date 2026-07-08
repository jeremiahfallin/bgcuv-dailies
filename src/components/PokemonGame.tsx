'use client';

import dynamic from 'next/dynamic';
import styles from './PokemonGame.module.css';

// The board picks a random target Pokémon, so it must render client-side only
// to keep the prerendered HTML deterministic.
const PokemonGameBoard = dynamic(() => import('./PokemonGameBoard'), {
  ssr: false,
  loading: () => (
    <div className={styles.loading}>
      <div className={styles.spinner}></div>
      <p>Loading Pokédex...</p>
    </div>
  ),
});

export function PokemonGame() {
  return <PokemonGameBoard />;
}
