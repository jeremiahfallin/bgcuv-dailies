'use client';

import * as React from 'react';
import { championData, Champion } from '@/data/champions';
import {
  ConnectionsGroup,
  ConnectionsPuzzle,
  createSeededRng,
  generateConnectionsPuzzle,
  shuffleArray,
} from '@/lib/connectionsGenerator';
import { DialogModal } from './ui/DialogModal';
import styles from './LolConnections.module.css';

type GameMode = 'daily' | 'infinite';

const MAX_MISTAKES = 4;
const GROUP_EMOJIS = ['🟨', '🟩', '🟦', '🟪'];

interface GameSetup {
  puzzle: ConnectionsPuzzle | null;
  tiles: string[];
  seedName: string;
}

// Build a fresh puzzle and shuffled board for the given mode
function createGameSetup(mode: GameMode): GameSetup {
  let seed: string;
  let seedName: string;

  if (mode === 'daily') {
    const today = new Date();
    const year = today.getUTCFullYear();
    const month = String(today.getUTCMonth() + 1).padStart(2, '0');
    const day = String(today.getUTCDate()).padStart(2, '0');
    seed = `lolconnections-daily-${year}-${month}-${day}`;
    seedName = `Daily #${year}${month}${day}`;
  } else {
    seed = `lolconnections-practice-${Math.random().toString(36).substring(2, 9)}`;
    seedName = 'Practice Match';
  }

  const rng = createSeededRng(seed);
  const puzzle = generateConnectionsPuzzle(championData, rng);
  if (!puzzle) {
    // Fallback in case of generation failure
    console.error('Failed to generate Connections board.');
    return { puzzle: null, tiles: [], seedName };
  }

  return { puzzle, tiles: shuffleArray(puzzle.championIds, rng), seedName };
}

export default function LolConnectionsBoard() {
  const [gameMode, setGameMode] = React.useState<GameMode>('daily');
  const [setup, setSetup] = React.useState<GameSetup>(() => createGameSetup('daily'));
  const [tiles, setTiles] = React.useState<string[]>(setup.tiles);
  const [selected, setSelected] = React.useState<string[]>([]);
  const [solvedGroups, setSolvedGroups] = React.useState<ConnectionsGroup[]>([]);
  const [autoRevealed, setAutoRevealed] = React.useState<ConnectionsGroup[]>([]);
  const [mistakes, setMistakes] = React.useState(0);
  const [pastGuesses, setPastGuesses] = React.useState<string[]>([]);
  const [guessHistory, setGuessHistory] = React.useState<string[]>([]);
  const [gameStatus, setGameStatus] = React.useState<'playing' | 'won' | 'lost'>('playing');
  const [message, setMessage] = React.useState<string | null>(null);
  const [shaking, setShaking] = React.useState(false);
  const [showRules, setShowRules] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const { puzzle, seedName } = setup;

  // Map to quickly look up champion full details by ID
  const champMap = React.useMemo(() => {
    const map: Record<string, Champion> = {};
    for (const c of championData) {
      map[c.id] = c;
    }
    return map;
  }, []);

  // Which group (by difficulty index) each board champion belongs to
  const groupIndexById = React.useMemo(() => {
    const map: Record<string, number> = {};
    if (puzzle) {
      puzzle.groups.forEach((group, i) => {
        for (const id of group.championIds) {
          map[id] = i;
        }
      });
    }
    return map;
  }, [puzzle]);

  // Transient UI timers, cleared on unmount
  const messageTimer = React.useRef<NodeJS.Timeout | null>(null);
  const shakeTimer = React.useRef<NodeJS.Timeout | null>(null);
  const copiedTimer = React.useRef<NodeJS.Timeout | null>(null);
  React.useEffect(
    () => () => {
      if (messageTimer.current) clearTimeout(messageTimer.current);
      if (shakeTimer.current) clearTimeout(shakeTimer.current);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
    },
    []
  );

  const flashMessage = (text: string) => {
    if (messageTimer.current) clearTimeout(messageTimer.current);
    setMessage(text);
    messageTimer.current = setTimeout(() => setMessage(null), 2500);
  };

  const triggerShake = () => {
    if (shakeTimer.current) clearTimeout(shakeTimer.current);
    setShaking(true);
    shakeTimer.current = setTimeout(() => setShaking(false), 500);
  };

  // Initializing or resetting the game
  const resetGame = (mode: GameMode) => {
    const next = createGameSetup(mode);
    setSetup(next);
    setTiles(next.tiles);
    setSelected([]);
    setSolvedGroups([]);
    setAutoRevealed([]);
    setMistakes(0);
    setPastGuesses([]);
    setGuessHistory([]);
    setGameStatus('playing');
    setMessage(null);
    setShaking(false);
    setCopied(false);
    setModalOpen(false);
  };

  const handleModeChange = (mode: GameMode) => {
    if (mode === gameMode) return;
    setGameMode(mode);
    resetGame(mode);
  };

  const toggleTile = (id: string) => {
    if (gameStatus !== 'playing') return;
    // Functional update so rapid taps can't clobber each other in one batch
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((s) => s !== id);
      if (prev.length < 4) return [...prev, id];
      return prev;
    });
  };

  const handleShuffle = () => {
    setTiles(shuffleArray(tiles, Math.random));
  };

  const handleSubmit = () => {
    if (gameStatus !== 'playing' || selected.length !== 4 || !puzzle) return;

    const guessKey = [...selected].sort().join('|');
    if (pastGuesses.includes(guessKey)) {
      flashMessage('Already guessed!');
      return;
    }
    setPastGuesses([...pastGuesses, guessKey]);
    setGuessHistory([
      ...guessHistory,
      selected.map((id) => GROUP_EMOJIS[groupIndexById[id]]).join(''),
    ]);

    const matched = puzzle.groups.find((group) =>
      selected.every((id) => group.championIds.includes(id))
    );

    if (matched) {
      const nextSolved = [...solvedGroups, matched];
      setSolvedGroups(nextSolved);
      setTiles(tiles.filter((id) => !matched.championIds.includes(id)));
      setSelected([]);
      if (nextSolved.length === puzzle.groups.length) {
        setGameStatus('won');
        setModalOpen(true);
      }
      return;
    }

    // Wrong guess
    triggerShake();
    const nextMistakes = mistakes + 1;
    setMistakes(nextMistakes);

    if (nextMistakes >= MAX_MISTAKES) {
      // Defeat: reveal the remaining groups in difficulty order
      setAutoRevealed(puzzle.groups.filter((g) => !solvedGroups.includes(g)));
      setTiles([]);
      setSelected([]);
      setGameStatus('lost');
      setModalOpen(true);
      return;
    }

    const closest = Math.max(
      ...puzzle.groups.map(
        (group) => selected.filter((id) => group.championIds.includes(id)).length
      )
    );
    if (closest === 3) {
      flashMessage('One away!');
    }
  };

  // Share results to clipboard
  const handleShare = () => {
    const result =
      gameStatus === 'won'
        ? `Solved with ${mistakes} mistake${mistakes === 1 ? '' : 's'}`
        : 'Out of tries this time';
    const text = `LoL Connections ${seedName}\n${result}\n\n${guessHistory.join(
      '\n'
    )}\n\nPlay here: https://bgcuv.bet/games/lolconnections`;

    navigator.clipboard.writeText(text).then(() => {
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      setCopied(true);
      copiedTimer.current = setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!puzzle) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>Drafting the Roster...</p>
      </div>
    );
  }

  const revealedGroups = [...solvedGroups, ...autoRevealed];

  return (
    <div className={styles.container}>
      {/* Game Dashboard */}
      <div className={styles.dashboardHeader}>
        <div className={styles.dashboardTopRow}>
          <div className={styles.modeToggle}>
            <button
              onClick={() => handleModeChange('daily')}
              className={`${styles.modeBtn} ${gameMode === 'daily' ? styles.modeBtnActive : ''}`}
            >
              📅 Daily Match
            </button>
            <button
              onClick={() => handleModeChange('infinite')}
              className={`${styles.modeBtn} ${gameMode === 'infinite' ? styles.modeBtnActive : ''}`}
            >
              ♾️ Practice Mode
            </button>
          </div>

          <div className={styles.statsRow}>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Groups</span>
              <span className={styles.statVal}>{solvedGroups.length}/4</span>
            </div>
            <div className={styles.statBox}>
              <span className={styles.statLabel}>Mistakes Left</span>
              <span className={styles.dots}>
                {Array.from({ length: MAX_MISTAKES }, (_, i) => (
                  <span
                    key={i}
                    className={`${styles.dot} ${i < MAX_MISTAKES - mistakes ? styles.dotFull : ''}`}
                  />
                ))}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.dashboardBottomRow}>
          <div className={styles.actionBtns}>
            <button onClick={() => resetGame(gameMode)} className={`${styles.btn} ${styles.secondaryBtn}`}>
              🔄 Reset Board
            </button>
            <button
              onClick={() => setShowRules((prev) => !prev)}
              className={`${styles.btn} ${styles.secondaryBtn}`}
            >
              ℹ️ {showRules ? 'Hide Rules' : 'How to Play'}
            </button>
          </div>

          {gameStatus !== 'playing' && (
            <button onClick={() => setModalOpen(true)} className={`${styles.btn} ${styles.primaryBtn}`}>
              🏆 Show Results
            </button>
          )}
        </div>
      </div>

      {/* Instructions */}
      {showRules && (
        <div className={styles.instructions}>
          <h3 className={styles.instructionsTitle}>How to Play LoL Connections</h3>
          <ul className={styles.instructionsList}>
            <li>The board holds <strong>16 champions</strong> hiding <strong>4 secret groups of 4</strong>.</li>
            <li>Each group shares one trait — class, region, resource, release year, designer, or voice actor — that <strong>none of the other 12 champions</strong> on the board have.</li>
            <li>Select 4 champions and hit <strong>Submit</strong> to test a group.</li>
            <li>You can make <strong>{MAX_MISTAKES} mistakes</strong> before the match is lost. &ldquo;One away!&rdquo; means 3 of your 4 belong together.</li>
            <li>Group colors show difficulty: 🟨 easiest → 🟩 → 🟦 → 🟪 hardest.</li>
            <li>The Daily Match is the same for everyone — practice mode rolls unlimited fresh boards.</li>
          </ul>
        </div>
      )}

      {/* Solved / revealed groups */}
      {revealedGroups.length > 0 && (
        <div className={styles.solvedStack}>
          {revealedGroups.map((group) => (
            <div
              key={group.label}
              className={`${styles.groupBar} ${styles[`diff${group.difficulty}`]} ${
                autoRevealed.includes(group) ? styles.groupBarMissed : ''
              }`}
            >
              <span className={styles.groupLabel}>
                {GROUP_EMOJIS[group.difficulty]} {group.label}
                {autoRevealed.includes(group) && <span className={styles.missedTag}> · missed</span>}
              </span>
              <span className={styles.groupNames}>
                {group.championIds.map((id) => champMap[id]?.name ?? id).join(' · ')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Tile grid */}
      {tiles.length > 0 && (
        <div className={styles.tilesGrid}>
          {tiles.map((id) => {
            const isSelected = selected.includes(id);
            return (
              <button
                key={id}
                onClick={() => toggleTile(id)}
                className={`${styles.tile} ${isSelected ? styles.tileSelected : ''} ${
                  isSelected && shaking ? styles.tileShake : ''
                }`}
                disabled={gameStatus !== 'playing'}
              >
                {champMap[id]?.name ?? id}
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback message */}
      <div className={styles.messageSlot}>
        {message && <span className={styles.message}>{message}</span>}
      </div>

      {/* Controls */}
      {gameStatus === 'playing' && (
        <div className={styles.controls}>
          <button onClick={handleShuffle} className={`${styles.btn} ${styles.secondaryBtn}`}>
            Shuffle
          </button>
          <button
            onClick={() => setSelected([])}
            className={`${styles.btn} ${styles.secondaryBtn}`}
            disabled={selected.length === 0}
          >
            Deselect All
          </button>
          <button
            onClick={handleSubmit}
            className={`${styles.btn} ${styles.submitBtn}`}
            disabled={selected.length !== 4}
          >
            Submit
          </button>
        </div>
      )}

      {/* Results Modal */}
      <DialogModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={gameStatus === 'won' ? '🎉 Nexus Connected!' : '💥 Out of Tries!'}
        description={
          gameStatus === 'won'
            ? `You found all 4 groups with ${mistakes} mistake${mistakes === 1 ? '' : 's'}.`
            : 'The remaining groups have been revealed on the board.'
        }
        actionText="Close"
      >
        <div className={styles.modalContent}>
          <div className={styles.emojiGrid}>
            {guessHistory.map((row, i) => (
              <div key={i} className={styles.emojiRow}>
                {row}
              </div>
            ))}
          </div>

          <div className={styles.statsGrid}>
            <div className={styles.modalStatLine}>
              <span>Puzzle:</span>
              <strong>{seedName}</strong>
            </div>
            <div className={styles.modalStatLine}>
              <span>Groups Found:</span>
              <strong>{solvedGroups.length}/4</strong>
            </div>
            <div className={styles.modalStatLine}>
              <span>Mistakes:</span>
              <strong>
                {mistakes}/{MAX_MISTAKES}
              </strong>
            </div>
          </div>

          <div className={styles.shareSection}>
            <button onClick={handleShare} className={styles.shareBtn}>
              📋 Copy Share Grid
            </button>
            {copied && <span className={styles.copiedText}>Copied results to clipboard!</span>}
          </div>

          <button onClick={() => resetGame(gameMode)} className={styles.modalResetBtn}>
            Play Again
          </button>
        </div>
      </DialogModal>
    </div>
  );
}
