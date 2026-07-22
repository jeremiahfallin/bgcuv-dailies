'use client';

import * as React from 'react';
import { Pokemon, pokemonData } from '@/data/pokemon';
import { PokemonSearch } from './PokemonSearch';
import { GuessedRow } from './GuessedRow';
import { DialogModal } from './ui/DialogModal';
import { getItem, setItem, removeItem } from '@/lib/storage';
import styles from './PokemonGame.module.css';

const STORAGE_KEY = 'bgcuv:pokewordle:current';

interface SavedPokemonGameState {
  targetId: string;
  guessIds: string[];
  gameStatus: 'playing' | 'won' | 'lost';
  modalOpen: boolean;
}

function randomPokemon(): Pokemon {
  return pokemonData[Math.floor(Math.random() * pokemonData.length)];
}

export default function PokemonGameBoard() {
  const [target, setTarget] = React.useState<Pokemon>(() => {
    const saved = getItem<SavedPokemonGameState | null>(STORAGE_KEY, null);
    if (saved && saved.targetId) {
      const found = pokemonData.find((p) => p.id === saved.targetId);
      if (found) return found;
    }
    return randomPokemon();
  });

  const [guesses, setGuesses] = React.useState<Pokemon[]>(() => {
    const saved = getItem<SavedPokemonGameState | null>(STORAGE_KEY, null);
    if (saved && saved.guessIds) {
      return saved.guessIds
        .map((id) => pokemonData.find((p) => p.id === id))
        .filter((p): p is Pokemon => Boolean(p));
    }
    return [];
  });

  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'lost'>(() => {
    const saved = getItem<SavedPokemonGameState | null>(STORAGE_KEY, null);
    return saved?.gameStatus ?? 'playing';
  });

  const [modalOpen, setModalOpen] = React.useState<boolean>(() => {
    const saved = getItem<SavedPokemonGameState | null>(STORAGE_KEY, null);
    return saved?.modalOpen ?? false;
  });

  // Save game state to localStorage whenever target, guesses, status, or modalOpen changes
  React.useEffect(() => {
    const savedState: SavedPokemonGameState = {
      targetId: target.id,
      guessIds: guesses.map((g) => g.id),
      gameStatus,
      modalOpen,
    };
    setItem(STORAGE_KEY, savedState);
  }, [target.id, guesses, gameStatus, modalOpen]);

  const startNewGame = () => {
    removeItem(STORAGE_KEY);
    setTarget(randomPokemon());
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

  return (
    <div className={styles.container}>
      {/* Game Dashboard Header */}
      <div className={styles.dashboardHeader}>
        <div className={styles.statusPanel}>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Attempts</span>
            <span className={styles.statVal}>{guesses.length}</span>
          </div>
          <div className={styles.statBox}>
            <span className={styles.statLabel}>Dataset Size</span>
            <span className={styles.statVal}>{pokemonData.length}</span>
          </div>
        </div>

        {gameStatus === 'playing' ? (
          <div className={styles.actionRow}>
            <PokemonSearch onSelect={handleGuess} excludeIds={excludeIds} />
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
              HINT: Guess as many times as you need. The target is from Generations 1 to 9. Pay attention to properties and arrows!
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
