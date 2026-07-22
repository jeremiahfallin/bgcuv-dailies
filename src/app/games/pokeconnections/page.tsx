import type { Metadata } from 'next';
import { PokemonConnections } from '@/components/PokemonConnections';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Poké Connections — Group the Pokémon',
  description:
    'Sort 16 Pokémon into 4 hidden groups of 4. Each group shares one trait — type, generation, color, habitat, or evolution stage — that the rest of the board does not.',
};

export default function PokeConnectionsPage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeText}>Poké Connections</span>
        </div>
        <h1 className={styles.title}>Group the Pokémon</h1>
        <p className={styles.subtitle}>
          16 Pokémon, 4 secret groups. Each group of 4 shares one trait that none of the other
          12 Pokémon on the board have. Find all four groups before you run out of mistakes!
        </p>
      </header>

      <main className={styles.main}>
        <div className={styles.gameWrapper}>
          <PokemonConnections />
        </div>
      </main>
    </div>
  );
}
