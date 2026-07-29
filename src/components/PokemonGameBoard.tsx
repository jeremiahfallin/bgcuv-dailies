'use client';

import * as React from 'react';
import { Pokemon, pokemonData } from '@/data/pokemon';
import { PokemonSearch } from './PokemonSearch';
import { GuessedRow } from './GuessedRow';
import { DialogModal } from './ui/DialogModal';
import { getItem, setItem, removeItem } from '@/lib/storage';
import styles from './PokemonGame.module.css';

export const GENERATION_OPTIONS = [
  { id: 0, label: 'All Gens', region: 'Gen 1–9', count: 1025 },
  { id: 1, label: 'Gen 1', region: 'Kanto', count: 151 },
  { id: 2, label: 'Gen 2', region: 'Johto', count: 100 },
  { id: 3, label: 'Gen 3', region: 'Hoenn', count: 135 },
  { id: 4, label: 'Gen 4', region: 'Sinnoh', count: 107 },
  { id: 5, label: 'Gen 5', region: 'Unova', count: 156 },
  { id: 6, label: 'Gen 6', region: 'Kalos', count: 72 },
  { id: 7, label: 'Gen 7', region: 'Alola', count: 88 },
  { id: 8, label: 'Gen 8', region: 'Galar', count: 96 },
  { id: 9, label: 'Gen 9', region: 'Paldea', count: 120 },
];

interface SavedPokemonGameState {
  genMode?: number;
  targetId: string;
  guessIds: string[];
  gameStatus: 'playing' | 'won' | 'lost';
  modalOpen: boolean;
}

function getStorageKey(genMode: number): string {
  return genMode === 0 ? 'bgcuv:pokewordle:current' : `bgcuv:pokewordle:gen${genMode}`;
}

function getPoolForGen(genMode: number): Pokemon[] {
  return genMode === 0 ? pokemonData : pokemonData.filter((p) => p.gen === genMode);
}

function randomPokemonFromPool(pool: Pokemon[]): Pokemon {
  return pool[Math.floor(Math.random() * pool.length)];
}

export default function PokemonGameBoard() {
  const [genMode, setGenMode] = React.useState<number>(() => {
    return getItem<number>('bgcuv:pokewordle:activeGenMode', 0);
  });

  const pool = React.useMemo(() => getPoolForGen(genMode), [genMode]);

  const [target, setTarget] = React.useState<Pokemon>(() => {
    const activeGen = getItem<number>('bgcuv:pokewordle:activeGenMode', 0);
    const key = getStorageKey(activeGen);
    const saved = getItem<SavedPokemonGameState | null>(key, null);
    if (saved && saved.targetId) {
      const found = pokemonData.find((p) => p.id === saved.targetId);
      if (found) return found;
    }
    return randomPokemonFromPool(getPoolForGen(activeGen));
  });

  const [guesses, setGuesses] = React.useState<Pokemon[]>(() => {
    const activeGen = getItem<number>('bgcuv:pokewordle:activeGenMode', 0);
    const key = getStorageKey(activeGen);
    const saved = getItem<SavedPokemonGameState | null>(key, null);
    if (saved && saved.guessIds) {
      return saved.guessIds
        .map((id) => pokemonData.find((p) => p.id === id))
        .filter((p): p is Pokemon => Boolean(p));
    }
    return [];
  });

  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'lost'>(() => {
    const activeGen = getItem<number>('bgcuv:pokewordle:activeGenMode', 0);
    const key = getStorageKey(activeGen);
    const saved = getItem<SavedPokemonGameState | null>(key, null);
    return saved?.gameStatus ?? 'playing';
  });

  const [modalOpen, setModalOpen] = React.useState<boolean>(() => {
    const activeGen = getItem<number>('bgcuv:pokewordle:activeGenMode', 0);
    const key = getStorageKey(activeGen);
    const saved = getItem<SavedPokemonGameState | null>(key, null);
    return saved?.modalOpen ?? false;
  });

  // Save game state to localStorage whenever target, guesses, status, or modalOpen changes
  React.useEffect(() => {
    const key = getStorageKey(genMode);
    const savedState: SavedPokemonGameState = {
      genMode,
      targetId: target.id,
      guessIds: guesses.map((g) => g.id),
      gameStatus,
      modalOpen,
    };
    setItem(key, savedState);
  }, [genMode, target.id, guesses, gameStatus, modalOpen]);

  const handleGenChange = (newGen: number) => {
    if (newGen === genMode) return;
    setItem('bgcuv:pokewordle:activeGenMode', newGen);
    setGenMode(newGen);

    const key = getStorageKey(newGen);
    const newPool = getPoolForGen(newGen);
    const saved = getItem<SavedPokemonGameState | null>(key, null);

    if (saved && saved.targetId) {
      const found = pokemonData.find((p) => p.id === saved.targetId);
      setTarget(found ?? randomPokemonFromPool(newPool));
      setGuesses(
        (saved.guessIds ?? [])
          .map((id) => pokemonData.find((p) => p.id === id))
          .filter((p): p is Pokemon => Boolean(p))
      );
      setGameStatus(saved.gameStatus ?? 'playing');
      setModalOpen(saved.modalOpen ?? false);
    } else {
      setTarget(randomPokemonFromPool(newPool));
      setGuesses([]);
      setGameStatus('playing');
      setModalOpen(false);
    }
  };

  const startNewGame = () => {
    const key = getStorageKey(genMode);
    removeItem(key);
    setTarget(randomPokemonFromPool(pool));
    setGuesses([]);
    setGameStatus('playing');
    setModalOpen(false);
  };

  const handleGuess = (pokemon: Pokemon) => {
    if (gameStatus !== 'playing') return;

    const newGuesses = [...guesses, pokemon];
    setGuesses(newGuesses);

    if (pokemon.id === target.id) {
      setGameStatus('won');
      setModalOpen(true);
    }
  };

  const handleGiveUp = () => {
    if (gameStatus === 'playing') {
      setGameStatus('lost');
      setModalOpen(true);
    }
  };

  // List of guessed IDs to filter them out of suggestions
  const excludeIds = React.useMemo(() => guesses.map((p) => p.id), [guesses]);

  const activeGenOption = GENERATION_OPTIONS.find((o) => o.id === genMode) ?? GENERATION_OPTIONS[0];

  return (
    <div className={styles.container}>
      {/* Game Dashboard Header */}
      <div className={styles.dashboardHeader}>
        {/* Generation Mode Selector */}
        <div className={styles.genSelectorWrapper}>
          <span className={styles.genSelectorLabel}>Generation Mode</span>
          <div className={styles.genSelector}>
            {GENERATION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                onClick={() => handleGenChange(opt.id)}
                className={`${styles.genBtn} ${genMode === opt.id ? styles.genBtnActive : ''}`}
              >
                <span>{opt.label}</span>
                <span className={styles.genRegion}>({opt.region})</span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.statusPanel}>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Attempts</span>
            <span className={styles.statVal}>{guesses.length}</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Pool Size</span>
            <span className={styles.statVal}>{pool.length}</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Active Mode</span>
            <span className={styles.statVal}>
              {genMode === 0 ? 'All Gens (1–9)' : `${activeGenOption.label} (${activeGenOption.region})`}
            </span>
          </div>
        </div>

        {gameStatus === 'playing' ? (
          <div className={styles.actionRow}>
            <PokemonSearch onSelect={handleGuess} excludeIds={excludeIds} pool={pool} />
            <button onClick={handleGiveUp} className={styles.giveUpBtn}>
              Give Up
            </button>
          </div>
        ) : (
          <div className={styles.resetRow}>
            <button onClick={startNewGame} className={styles.playAgainBtn}>
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Guessed History Grid */}
      <div className={styles.gridContainer}>
        {guesses.length > 0 ? (
          <div className={styles.tableWrapper}>
            <div className={styles.gridHeader}>
              <span className={styles.headerLabel}>Pokémon</span>
              <span className={styles.headerLabel}>Gen</span>
              <span className={styles.headerLabel}>Type 1</span>
              <span className={styles.headerLabel}>Type 2</span>
              <span className={styles.headerLabel}>Height</span>
              <span className={styles.headerLabel}>Weight</span>
              <span className={styles.headerLabel}>Stage</span>
              <span className={styles.headerLabel}>Evolved</span>
              <span className={styles.headerLabel}>Color</span>
              <span className={styles.headerLabel}>Habitat</span>
            </div>

            <div className={styles.historyList}>
              {guesses
                .slice()
                .reverse() // Display newest guess at the top for better scroll visibility
                .map((guess) => (
                  <GuessedRow key={guess.id} guess={guess} target={target} />
                ))}
            </div>
          </div>
        ) : (
          <div className={styles.startBanner}>
            <div className={styles.pokeballBackground}></div>
            <p className={styles.bannerText}>Make your first guess to begin the match!</p>
            <p className={styles.bannerSubtext}>
              HINT: Guess as many times as you need. The target is from {genMode === 0 ? 'Generations 1 to 9' : `${activeGenOption.label} (${activeGenOption.region})`}. Pay attention to properties and arrows!
            </p>
          </div>
        )}
      </div>

      {/* End Game Modal */}
      <DialogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={gameStatus === 'won' ? '🎉 Victory!' : '🔍 Answer'}
        description={
          gameStatus === 'won'
            ? `Fantastic! You guessed the target Pokémon in ${guesses.length} tries.`
            : `Here is the secret Pokémon you were looking for:`
        }
        actionText="Close"
      >
        <div className={styles.modalContent}>
          <div className={styles.targetProfile}>
            <div className={styles.targetImageMock}>
              <span className={styles.mockBall}></span>
            </div>
            <div className={styles.targetInfo}>
              <span className={styles.targetId}>#{target.id.padStart(3, '0')}</span>
              <h3 className={styles.targetName}>{target.name}</h3>
              <div className={styles.targetTypes}>
                <span className={`${styles.typeBadge} ${styles[target.type1]}`}>{target.type1}</span>
                {target.type2 && (
                  <span className={`${styles.typeBadge} ${styles[target.type2]}`}>{target.type2}</span>
                )}
              </div>
            </div>
          </div>
          <div className={styles.targetStats}>
            <div className={styles.statLine}>
              <strong>Generation:</strong> Gen {target.gen}
            </div>
            <div className={styles.statLine}>
              <strong>Height:</strong> {target.height / 10} m
            </div>
            <div className={styles.statLine}>
              <strong>Weight:</strong> {target.weight / 10} kg
            </div>
          </div>
          <button onClick={startNewGame} className={styles.modalResetBtn}>
            Play Again
          </button>
        </div>
      </DialogModal>
    </div>
  );
}
