'use client';

import * as React from 'react';
import { Champion, championData } from '@/data/champions';
import { ChampionSearch } from './ChampionSearch';
import { GuessedChampionRow } from './GuessedChampionRow';
import { DialogModal } from './ui/DialogModal';
import { getItem, setItem, removeItem } from '@/lib/storage';
import styles from './ChampionGame.module.css';

const STORAGE_KEY = 'bgcuv:lolwordle:current';

interface SavedChampionGameState {
  targetId: string;
  guessIds: string[];
  gameStatus: 'playing' | 'won' | 'lost';
  modalOpen: boolean;
}

function randomChampion(): Champion {
  return championData[Math.floor(Math.random() * championData.length)];
}

export default function ChampionGameBoard() {
  const [target, setTarget] = React.useState<Champion>(() => {
    const saved = getItem<SavedChampionGameState | null>(STORAGE_KEY, null);
    if (saved && saved.targetId) {
      const found = championData.find((c) => c.id === saved.targetId);
      if (found) return found;
    }
    return randomChampion();
  });

  const [guesses, setGuesses] = React.useState<Champion[]>(() => {
    const saved = getItem<SavedChampionGameState | null>(STORAGE_KEY, null);
    if (saved && saved.guessIds) {
      return saved.guessIds
        .map((id) => championData.find((c) => c.id === id))
        .filter((c): c is Champion => Boolean(c));
    }
    return [];
  });

  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'lost'>(() => {
    const saved = getItem<SavedChampionGameState | null>(STORAGE_KEY, null);
    return saved?.gameStatus ?? 'playing';
  });

  const [modalOpen, setModalOpen] = React.useState<boolean>(() => {
    const saved = getItem<SavedChampionGameState | null>(STORAGE_KEY, null);
    return saved?.modalOpen ?? false;
  });

  // Save game state to localStorage whenever target, guesses, status, or modalOpen changes
  React.useEffect(() => {
    const savedState: SavedChampionGameState = {
      targetId: target.id,
      guessIds: guesses.map((g) => g.id),
      gameStatus,
      modalOpen,
    };
    setItem(STORAGE_KEY, savedState);
  }, [target.id, guesses, gameStatus, modalOpen]);

  const startNewGame = () => {
    removeItem(STORAGE_KEY);
    setTarget(randomChampion());
    setGuesses([]);
    setGameStatus('playing');
    setModalOpen(false);
  };

  const handleGuess = (champion: Champion) => {
    if (gameStatus !== 'playing') return;

    const newGuesses = [...guesses, champion];
    setGuesses(newGuesses);

    if (champion.id === target.id) {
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

  // List of guessed IDs to exclude from options suggestions
  const excludeIds = React.useMemo(() => guesses.map((c) => c.id), [guesses]);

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
            <span className={styles.statLabel}>Champions Pool</span>
            <span className={styles.statVal}>{championData.length}</span>
          </div>
        </div>

        {gameStatus === 'playing' ? (
          <div className={styles.actionRow}>
            <ChampionSearch onSelect={handleGuess} excludeIds={excludeIds} />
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
              <span className={styles.headerLabel}>Champion</span>
              <span className={styles.headerLabel}>Role 1</span>
              <span className={styles.headerLabel}>Role 2</span>
              <span className={styles.headerLabel}>Resource</span>
              <span className={styles.headerLabel}>Region</span>
              <span className={styles.headerLabel}>Released</span>
              <span className={styles.headerLabel}>Patch</span>
              <span className={styles.headerLabel}>Voice Actor</span>
              <span className={styles.headerLabel}>Designer</span>
              <span className={styles.headerLabel}>Range</span>
              <span className={styles.headerLabel}>Difficulty</span>
              <span className={styles.headerLabel}>Attack</span>
              <span className={styles.headerLabel}>Magic</span>
              <span className={styles.headerLabel}>Defense</span>
            </div>

            <div className={styles.historyList}>
              {guesses
                .slice()
                .reverse() // Display newest guess at the top for better scroll visibility
                .map((guess) => (
                  <GuessedChampionRow key={guess.id} guess={guess} target={target} />
                ))}
            </div>
          </div>
        ) : (
          <div className={styles.startBanner}>
            <div className={styles.swordsBackground}></div>
            <p className={styles.bannerText}>Make your first guess to enter the Rift!</p>
            <p className={styles.bannerSubtext}>
              HINT: Guess as many times as you need. Pay attention to properties, colors, and direction arrows!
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
            ? `Epic! You guessed the target Champion in ${guesses.length} attempts.`
            : `Here is the secret Champion you were looking for:`
        }
        actionText="Close"
      >
        <div className={styles.modalContent}>
          <div className={styles.targetProfile}>
            <div className={styles.targetImageMock}>
              <span className={styles.mockLogo}>L</span>
            </div>
            <div className={styles.targetInfo}>
              <h3 className={styles.targetName}>{target.name}</h3>
              <span className={styles.targetTitle}>{target.title}</span>
              <div className={styles.targetRoles}>
                <span className={`${styles.roleBadge} ${styles[target.role1.toLowerCase()]}`}>
                  {target.role1}
                </span>
                {target.role2 !== 'None' && (
                  <span className={`${styles.roleBadge} ${styles[target.role2.toLowerCase()]}`}>
                    {target.role2}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className={styles.targetStats}>
            <div className={styles.statLine}>
              <strong>Resource:</strong> {target.resource || 'None'}
            </div>
            <div className={styles.statLine}>
              <strong>Region:</strong> {target.region}
            </div>
            <div className={styles.statLine}>
              <strong>Release Date:</strong> {target.releaseDate} ({target.releasePatch})
            </div>
            <div className={styles.statLine}>
              <strong>Voice Actor:</strong> {target.voiceActor}
            </div>
            <div className={styles.statLine}>
              <strong>Designer(s):</strong> {target.designer.join(', ')}
            </div>
            <div className={styles.statLine}>
              <strong>Attack Range:</strong> {target.range}
            </div>
            <div className={styles.statLine}>
              <strong>Attributes:</strong> Atk: {target.attack} | Mag: {target.magic} | Def: {target.defense} | Diff: {target.difficulty}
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
