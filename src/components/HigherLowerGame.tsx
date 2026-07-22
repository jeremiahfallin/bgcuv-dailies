'use client';

import * as React from 'react';
import {
  type DatasetType,
  type QuestionPair,
  generateQuestionPair,
  generateDailySequence,
} from '@/lib/higherLowerEngine';
import { DialogModal } from './ui/DialogModal';
import { getItem, setItem, removeItem } from '@/lib/storage';
import styles from './HigherLowerGame.module.css';

type GameMode = 'daily' | 'infinite';

interface SavedHigherLowerState {
  dataset: DatasetType;
  gameMode: GameMode;
  currentPair: QuestionPair;
  dailySequence: QuestionPair[];
  dailyIndex: number;
  streak: number;
  bestStreak: number;
  history: ('correct' | 'wrong')[];
  gameStatus: 'playing' | 'won' | 'lost';
  modalOpen: boolean;
}

function getDailySeed(dataset: DatasetType): { seed: string; seedName: string; key: string } {
  const today = new Date();
  const year = today.getUTCFullYear();
  const month = String(today.getUTCMonth() + 1).padStart(2, '0');
  const day = String(today.getUTCDate()).padStart(2, '0');
  const dateStr = `${year}-${month}-${day}`;
  const seed = `higherlower-${dataset}-daily-${dateStr}`;
  const seedName = `Daily #${year}${month}${day}`;
  const key = `bgcuv:higherlower:${dataset}:daily:${dateStr}`;
  return { seed, seedName, key };
}

function getPracticeKey(dataset: DatasetType): string {
  return `bgcuv:higherlower:${dataset}:practice`;
}

export default function HigherLowerGame() {
  const [dataset, setDataset] = React.useState<DatasetType>('pokemon');
  const [gameMode, setGameMode] = React.useState<GameMode>('daily');

  const dailyInfo = React.useMemo(() => getDailySeed(dataset), [dataset]);
  const storageKey = gameMode === 'daily' ? dailyInfo.key : getPracticeKey(dataset);

  // Lazy state initializations
  const [dailySequence, setDailySequence] = React.useState<QuestionPair[]>(() => {
    const saved = getItem<SavedHigherLowerState | null>(dailyInfo.key, null);
    if (saved && saved.dailySequence && saved.dailySequence.length === 10) {
      return saved.dailySequence;
    }
    return generateDailySequence(dataset, dailyInfo.seed);
  });

  const [dailyIndex, setDailyIndex] = React.useState<number>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.dailyIndex ?? 0;
  });

  const [currentPair, setCurrentPair] = React.useState<QuestionPair>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    if (saved && saved.currentPair) return saved.currentPair;
    if (gameMode === 'daily') return dailySequence[0];
    return generateQuestionPair(dataset, Math.random);
  });

  const [revealed, setRevealed] = React.useState<boolean>(false);
  const [streak, setStreak] = React.useState<number>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.streak ?? 0;
  });

  const [bestStreak, setBestStreak] = React.useState<number>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.bestStreak ?? 0;
  });

  const [history, setHistory] = React.useState<('correct' | 'wrong')[]>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.history ?? [];
  });

  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'lost'>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.gameStatus ?? 'playing';
  });

  const [message, setMessage] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState<boolean>(() => {
    const saved = getItem<SavedHigherLowerState | null>(storageKey, null);
    return saved?.modalOpen ?? false;
  });
  const [copied, setCopied] = React.useState(false);

  // Auto-save to localStorage
  React.useEffect(() => {
    const stateToSave: SavedHigherLowerState = {
      dataset,
      gameMode,
      currentPair,
      dailySequence,
      dailyIndex,
      streak,
      bestStreak,
      history,
      gameStatus,
      modalOpen,
    };
    setItem(storageKey, stateToSave);
  }, [
    storageKey,
    dataset,
    gameMode,
    currentPair,
    dailySequence,
    dailyIndex,
    streak,
    bestStreak,
    history,
    gameStatus,
    modalOpen,
  ]);

  const startNewMatch = (newDataset: DatasetType = dataset, newMode: GameMode = gameMode) => {
    setRevealed(false);
    setMessage(null);
    setCopied(false);

    const nextDaily = getDailySeed(newDataset);
    const nextKey = newMode === 'daily' ? nextDaily.key : getPracticeKey(newDataset);

    const saved = getItem<SavedHigherLowerState | null>(nextKey, null);
    if (saved) {
      setDailySequence(saved.dailySequence ?? generateDailySequence(newDataset, nextDaily.seed));
      setDailyIndex(saved.dailyIndex ?? 0);
      setCurrentPair(saved.currentPair);
      setStreak(saved.streak ?? 0);
      setBestStreak(saved.bestStreak ?? 0);
      setHistory(saved.history ?? []);
      setGameStatus(saved.gameStatus ?? 'playing');
      setModalOpen(saved.modalOpen ?? false);
    } else {
      const freshDailySeq = generateDailySequence(newDataset, nextDaily.seed);
      setDailySequence(freshDailySeq);
      setDailyIndex(0);
      const firstPair = newMode === 'daily' ? freshDailySeq[0] : generateQuestionPair(newDataset, Math.random);
      setCurrentPair(firstPair);
      setStreak(0);
      setHistory([]);
      setGameStatus('playing');
      setModalOpen(false);
    }
  };

  const handleDatasetChange = (newDataset: DatasetType) => {
    if (newDataset === dataset) return;
    setDataset(newDataset);
    startNewMatch(newDataset, gameMode);
  };

  const handleModeChange = (newMode: GameMode) => {
    if (newMode === gameMode) return;
    setGameMode(newMode);
    startNewMatch(dataset, newMode);
  };

  const handleGuess = (userChoice: 'higher' | 'lower') => {
    if (gameStatus !== 'playing' || revealed) return;

    setRevealed(true);
    const isCorrect = userChoice === currentPair.answer;
    const nextHistory = [...history, isCorrect ? ('correct' as const) : ('wrong' as const)];
    setHistory(nextHistory);

    if (isCorrect) {
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
      setMessage('✅ Correct!');
    } else {
      setMessage('❌ Wrong!');
    }

    setTimeout(() => {
      setRevealed(false);
      setMessage(null);

      if (gameMode === 'daily') {
        const nextIndex = dailyIndex + 1;
        setDailyIndex(nextIndex);

        if (!isCorrect || nextIndex >= 10) {
          const finalStatus = isCorrect && nextIndex >= 10 ? 'won' : 'lost';
          setGameStatus(finalStatus);
          setModalOpen(true);
        } else {
          setCurrentPair(dailySequence[nextIndex]);
        }
      } else {
        // Practice Mode
        if (!isCorrect) {
          setGameStatus('lost');
          setModalOpen(true);
        } else {
          setCurrentPair(generateQuestionPair(dataset, Math.random));
        }
      }
    }, 1500);
  };

  const handleShare = () => {
    const modeLabel = gameMode === 'daily' ? dailyInfo.seedName : 'Practice Streak';
    const icons = history.map((h) => (h === 'correct' ? '🟩' : '🟥')).join('');
    const text = `Higher/Lower (${dataset === 'pokemon' ? 'Pokémon' : 'LoL'}) ${modeLabel}\nScore: ${streak} | Grid: ${icons}\n\nPlay here: https://bgcuv.bet/games/higherlower`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className={styles.container}>
      {/* Dashboard Header */}
      <div className={styles.dashboardHeader}>
        <div className={styles.topRow}>
          <div className={styles.datasetToggle}>
            <button
              onClick={() => handleDatasetChange('pokemon')}
              className={`${styles.toggleBtn} ${dataset === 'pokemon' ? styles.toggleBtnActive : ''}`}
            >
              🔴 Pokémon
            </button>
            <button
              onClick={() => handleDatasetChange('lol')}
              className={`${styles.toggleBtn} ${dataset === 'lol' ? styles.toggleBtnActive : ''}`}
            >
              ⚔️ LoL Champions
            </button>
          </div>

          <div className={styles.modeToggle}>
            <button
              onClick={() => handleModeChange('daily')}
              className={`${styles.toggleBtn} ${gameMode === 'daily' ? styles.toggleBtnActive : ''}`}
            >
              📅 Daily 10
            </button>
            <button
              onClick={() => handleModeChange('infinite')}
              className={`${styles.toggleBtn} ${gameMode === 'infinite' ? styles.toggleBtnActive : ''}`}
            >
              ♾️ Infinite Streak
            </button>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>
                {gameMode === 'daily' ? 'Progress' : 'Current Streak'}
              </span>
              <span className={styles.statVal}>
                {gameMode === 'daily' ? `${dailyIndex}/10` : streak}
              </span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Best Streak</span>
              <span className={`${styles.statVal} ${styles.highVal}`}>{bestStreak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Question Header */}
      <div className={styles.questionBanner}>
        <h2 className={styles.questionText}>{currentPair.questionText}</h2>
        <span className={styles.questionAttr}>Target Attribute: {currentPair.attrLabel}</span>
      </div>

      {/* Dual Card Arena */}
      <div className={styles.arena}>
        {/* Card A (Base Item) */}
        <div className={styles.card}>
          <div className={styles.cardImageWrapper}>
            {currentPair.itemA.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentPair.itemA.imageUrl} alt="" className={styles.cardImg} />
            ) : (
              <span className={styles.mockIcon}>{dataset === 'pokemon' ? '🐾' : '⚔️'}</span>
            )}
          </div>
          <h3 className={styles.cardName}>{currentPair.itemA.name}</h3>
          <span className={styles.cardSubtext}>{currentPair.itemA.subtext}</span>
          <div className={styles.statDisplay}>
            <span className={styles.statValueText}>{currentPair.itemA.formattedVal}</span>
          </div>
        </div>

        {/* VS Divider */}
        <div className={styles.vsBadge}>VS</div>

        {/* Card B (Target Item) */}
        <div className={styles.card}>
          <div className={styles.cardImageWrapper}>
            {currentPair.itemB.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={currentPair.itemB.imageUrl} alt="" className={styles.cardImg} />
            ) : (
              <span className={styles.mockIcon}>{dataset === 'pokemon' ? '🐾' : '⚔️'}</span>
            )}
          </div>
          <h3 className={styles.cardName}>{currentPair.itemB.name}</h3>
          <span className={styles.cardSubtext}>{currentPair.itemB.subtext}</span>
          <div className={styles.statDisplay}>
            {revealed ? (
              <span className={styles.statValueText}>{currentPair.itemB.formattedVal}</span>
            ) : (
              <span className={styles.statHidden}>???</span>
            )}
          </div>

          {/* Action Buttons */}
          {gameStatus === 'playing' && (
            <div className={styles.controls}>
              <button
                onClick={() => handleGuess('higher')}
                className={styles.higherBtn}
                disabled={revealed}
              >
                ▲ HIGHER
              </button>
              <button
                onClick={() => handleGuess('lower')}
                className={styles.lowerBtn}
                disabled={revealed}
              >
                ▼ LOWER
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Slot */}
      <div className={styles.feedbackSlot}>
        {message && (
          <div
            className={
              message.includes('Correct') ? styles.feedbackCorrect : styles.feedbackWrong
            }
          >
            {message}
          </div>
        )}
      </div>

      {/* Results Modal */}
      <DialogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={gameStatus === 'won' ? '🎉 Victory!' : '💥 Game Over'}
        description={
          gameStatus === 'won'
            ? `Fantastic! You cleared the 10-question daily challenge with a streak of ${streak}!`
            : `Your streak ended at ${streak}.`
        }
        actionText="Close"
      >
        <div className={styles.modalContent}>
          <div className={styles.modalStatRow}>
            <span>Final Score / Streak:</span>
            <strong>{streak}</strong>
          </div>
          <div className={styles.modalStatRow}>
            <span>Best Streak:</span>
            <strong>{bestStreak}</strong>
          </div>

          <button onClick={handleShare} className={styles.shareBtn}>
            📋 Copy Results Grid
          </button>
          {copied && <span>Copied results to clipboard!</span>}

          <button
            onClick={() => {
              removeItem(storageKey);
              startNewMatch();
            }}
            className={styles.modalResetBtn}
          >
            Play Again
          </button>
        </div>
      </DialogModal>
    </div>
  );
}
