import type { Tile } from '../types/game';
import { createFraction } from './fraction';
import { findHint } from './hint';

function tile(id: number, numerator: number, denominator = 1): Tile {
  return {
    id,
    value: createFraction(numerator, denominator),
    merged: false,
  };
}

describe('findHint', () => {
  it('suggests a pair that keeps the hand solvable', () => {
    const tiles = [tile(1, 1), tile(2, 1), tile(3, 1), tile(4, 8)];

    expect(findHint(tiles)).toEqual({
      leftId: 1,
      rightId: 2,
      leftValue: createFraction(1),
      rightValue: createFraction(1),
      operator: '+',
      result: createFraction(2),
    });
  });

  it('prefers a positive operation over a negative one', () => {
    const tiles = [tile(1, 1), tile(2, 2), tile(3, 2), tile(4, 8)];

    expect(findHint(tiles)).toEqual({
      leftId: 2,
      rightId: 1,
      leftValue: createFraction(2),
      rightValue: createFraction(1),
      operator: '-',
      result: createFraction(1),
    });
  });

  it('suggests the fraction move needed for a hard hand', () => {
    const tiles = [tile(1, 3), tile(2, 3), tile(3, 8), tile(4, 8)];

    expect(findHint(tiles)).toEqual({
      leftId: 3,
      rightId: 1,
      leftValue: createFraction(8),
      rightValue: createFraction(3),
      operator: '/',
      result: createFraction(8, 3),
    });
  });

  it('returns null for a dead-end board and skips invalid division', () => {
    const tiles = [tile(1, 0), tile(2, 1), tile(3, 1), tile(4, 1)];

    expect(findHint(tiles)).toBeNull();
  });
});
