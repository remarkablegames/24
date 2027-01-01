import type { Difficulty, Random, Solution } from '../types/game';
import { createFraction } from './fraction';
import { solve } from './solver';

export interface DifficultyConfig {
  label: string;
  range: string;
  tagline: string;
  maxNumber: number;
  minSolutions: number;
  maxSolutions: number;
}

export const DIFFICULTY_ORDER: readonly Difficulty[] = [
  'easy',
  'medium',
  'hard',
];

export const DIFFICULTIES: Record<Difficulty, DifficultyConfig> = {
  easy: {
    label: 'Easy',
    range: '1–9',
    tagline: 'Plenty of routes',
    maxNumber: 9,
    minSolutions: 10,
    maxSolutions: Number.POSITIVE_INFINITY,
  },
  medium: {
    label: 'Medium',
    range: '1–10',
    tagline: 'A little more resistance',
    maxNumber: 10,
    minSolutions: 3,
    maxSolutions: 9,
  },
  hard: {
    label: 'Hard',
    range: '1–13',
    tagline: 'Few routes, face cards welcome',
    maxNumber: 13,
    minSolutions: 1,
    maxSolutions: 2,
  },
};

const HAND_SIZE = 4;
const MAX_ATTEMPTS = 40;

function requiresFraction(solutions: readonly Solution[]): boolean {
  return solutions.every((solution) => solution.usesFraction);
}

export function generateHand(
  difficulty: Difficulty,
  random: Random = Math.random,
  previous: readonly number[] = [],
): number[] {
  const config = DIFFICULTIES[difficulty];
  let fallback: number[] | null = null;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const candidate = Array.from(
      { length: HAND_SIZE },
      () => Math.floor(random() * config.maxNumber) + 1,
    ).sort((first, second) => first - second);

    if (candidate.join(',') === previous.join(',')) {
      continue;
    }

    const solutions = solve(candidate.map((number) => createFraction(number)));
    const solutionCount = solutions.length;

    if (
      solutionCount < config.minSolutions ||
      solutionCount > config.maxSolutions
    ) {
      continue;
    }

    if (difficulty === 'hard' && !requiresFraction(solutions)) {
      fallback ??= candidate;
      continue;
    }

    return candidate;
  }

  if (fallback !== null) {
    return fallback;
  }

  throw new Error('Unable to generate a solvable hand');
}
