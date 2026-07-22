import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.badge}>
          <span className={styles.badgeText}>bgcuv.bet Arcade</span>
        </div>
        <h1 className={styles.title}>Pick Your Game</h1>
        <p className={styles.subtitle}>
          Wordle-style guessing games and logic puzzles for Pokémon and League of Legends fans.
          No accounts, no timers on you — just guess until you get it.
        </p>
      </header>

      <div className={styles.grid}>
        {/* Game Card: PokeWordle */}
        <div className={styles.card}>
          <div className={`${styles.cardVisual} ${styles.pokemonVisual}`}>
            <span className={styles.pokeballIcon}></span>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.tags}>
              <span className={styles.tag}>1,025 Pokémon</span>
              <span className={styles.tag}>Gen 1–9</span>
              <span className={styles.tag}>Unlimited Guesses</span>
            </div>
            <h2 className={styles.cardTitle}>PokéWordle Match</h2>
            <p className={styles.cardDesc}>
              A Wordle-style guessing game covering all 1,025 Pokémon across Generations 1 to 9.
              Compare types, generation, size, evolution stage, and habitat!
            </p>
            <Link href="/games/pokewordle" className={styles.playBtn}>
              Play Game
            </Link>
          </div>
        </div>

        {/* Game Card: LoLWordle */}
        <div className={styles.card}>
          <div className={`${styles.cardVisual} ${styles.lolVisual}`}>
            <span className={styles.lolIcon}>⚔️</span>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.tags}>
              <span className={styles.tag}>Full Roster</span>
              <span className={styles.tag}>14 Trait Clues</span>
              <span className={styles.tag}>Unlimited Guesses</span>
            </div>
            <h2 className={styles.cardTitle}>LoLWordle Match</h2>
            <p className={styles.cardDesc}>
              Guess the hidden League of Legends champion. Compare roles, resources, region,
              release year, range, difficulty, and core stats!
            </p>
            <Link href="/games/lolwordle" className={styles.playBtn}>
              Play Game
            </Link>
          </div>
        </div>

        {/* Game Card: LoL Connections */}
        <div className={styles.card}>
          <div className={`${styles.cardVisual} ${styles.nerdleVisual}`}>
            <span className={styles.nerdleIcon}>🧩</span>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.tags}>
              <span className={styles.tag}>Daily Puzzle</span>
              <span className={styles.tag}>4 Secret Groups</span>
              <span className={styles.tag}>4 Mistakes</span>
            </div>
            <h2 className={styles.cardTitle}>LoL Connections</h2>
            <p className={styles.cardDesc}>
              Sort 16 champions into 4 hidden groups of 4. Each group shares one trait —
              class, region, resource, release year, or designer — that the rest of the board doesn&apos;t!
            </p>
            <Link href="/games/lolconnections" className={styles.playBtn}>
              Play Game
            </Link>
          </div>
        </div>

        {/* Game Card: Poké Connections */}
        <div className={styles.card}>
          <div className={`${styles.cardVisual} ${styles.pokemonVisual}`}>
            <span className={styles.nerdleIcon}>🧩</span>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.tags}>
              <span className={styles.tag}>Daily Puzzle</span>
              <span className={styles.tag}>4 Secret Groups</span>
              <span className={styles.tag}>1,025 Pokémon</span>
            </div>
            <h2 className={styles.cardTitle}>Poké Connections</h2>
            <p className={styles.cardDesc}>
              Sort 16 Pokémon into 4 hidden groups of 4. Each group shares one trait —
              type, generation, color, habitat, or evolution stage — that the rest of the board doesn&apos;t!
            </p>
            <Link href="/games/pokeconnections" className={styles.playBtn}>
              Play Game
            </Link>
          </div>
        </div>

        {/* Game Card: Higher/Lower Streak */}
        <div className={styles.card}>
          <div className={`${styles.cardVisual} ${styles.pokemonVisual}`}>
            <span className={styles.nerdleIcon}>📈</span>
          </div>
          <div className={styles.cardContent}>
            <div className={styles.tags}>
              <span className={styles.tag}>Daily 10 Match</span>
              <span className={styles.tag}>Infinite Mode</span>
              <span className={styles.tag}>Pokémon &amp; LoL</span>
            </div>
            <h2 className={styles.cardTitle}>Higher / Lower Streak</h2>
            <p className={styles.cardDesc}>
              Compare weight, height, attack range, power, and release dates. Is Wailord heavier than Steelix? Does Vayne outrange Caitlyn?
            </p>
            <Link href="/games/higherlower" className={styles.playBtn}>
              Play Game
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
