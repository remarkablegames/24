import type { Difficulty, Stats } from '../types/game';

export const STORAGE_KEY = 'org.remarkablegames.24';

export interface Progress {
  difficulty: Difficulty;
  stats: Stats;
}

function createDefaultProgress(): Progress {
  return {
    difficulty: 'medium',
    stats: {
      solved: { easy: 0, medium: 0, hard: 0 },
    },
  };
}

function isDifficulty(value: unknown): value is Difficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSolvedCounts(value: unknown): value is Record<Difficulty, number> {
  return (
    isRecord(value) &&
    isNonNegativeInteger(value.easy) &&
    isNonNegativeInteger(value.medium) &&
    isNonNegativeInteger(value.hard)
  );
}

function toProgress(value: unknown): Progress | null {
  if (!isRecord(value)) {
    return null;
  }

  const { difficulty, solved } = value;

  if (!isDifficulty(difficulty) || !isSolvedCounts(solved)) {
    return null;
  }

  return {
    difficulty,
    stats: { solved },
  };
}

function parseProgress(raw: string | null): Progress {
  if (raw === null) {
    return createDefaultProgress();
  }

  try {
    return toProgress(JSON.parse(raw)) ?? createDefaultProgress();
  } catch {
    return createDefaultProgress();
  }
}

export function loadProgress(): Progress {
  let raw: string | null;

  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return createDefaultProgress();
  }

  return parseProgress(raw);
}

export function saveProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        difficulty: progress.difficulty,
        ...progress.stats,
      }),
    );
  } catch {
    // Storage can be unavailable or full; the game continues in memory.
  }
}
