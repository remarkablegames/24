import { renderHook } from '@testing-library/react';
import { STORAGE_KEY } from 'src/utils/storage';

import { useGame } from './useGame';

function randomForHand(
  hand: readonly number[],
  maxNumber: number,
): () => number {
  let index = 0;

  return () => {
    const value = hand[index % hand.length];
    index += 1;
    return (value - 0.5) / maxNumber;
  };
}

describe('useGame', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('accepts an injected random source and persists initial progress', () => {
    const { result } = renderHook(() =>
      useGame(randomForHand([1, 1, 2, 8], 9)),
    );

    expect(
      result.current.state.initialTiles.map((tile) => tile.value.numerator),
    ).toEqual([1, 1, 2, 8]);
    expect(result.current.state.difficulty).toBe('easy');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({
        difficulty: 'easy',
        solved: 0,
        streak: 0,
        bestStreak: 0,
      }),
    );
  });
});
