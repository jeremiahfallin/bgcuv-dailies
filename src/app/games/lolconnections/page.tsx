import type { Metadata } from 'next';
import { LolConnections } from '@/components/LolConnections';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'LoL Connections — Group the Champions',
  description:
    'Sort 16 League of Legends champions into 4 hidden groups of 4. Each group shares one trait the rest of the board does not — find them all in 4 mistakes or fewer.',
};

export default function LolConnectionsPage() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeText}>LoL Connections</span>
        </div>
        <h1 className={styles.title}>Group the Champions</h1>
        <p className={styles.subtitle}>
          16 champions, 4 secret groups. Each group of 4 shares one trait that none of the other
          12 champions on the board have. Find all four groups before you run out of mistakes!
        </p>
      </header>

      <main className={styles.main}>
        <div className={styles.gameWrapper}>
          <LolConnections />
        </div>
      </main>
    </div>
  );
}
