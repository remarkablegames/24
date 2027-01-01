import type { Random } from '../types/game';
import { DIFFICULTIES, DIFFICULTY_ORDER, generateHand } from './puzzle';

function randomForHands(
  hands: readonly (readonly number[])[],
  maxNumber: number,
): Random {
  const draws = hands.flat();
  let index = 0;

  return () => {
    const value = draws[Math.min(index, draws.length - 1)];
    index += 1;
    return (value - 0.5) / maxNumber;
  };
}

describe('puzzle generation', () => {
  it('exposes the difficulty order and configuration', () => {
    expect(DIFFICULTY_ORDER).toEqual(['easy', 'medium', 'hard']);
    expect(DIFFICULTIES.easy).toMatchObject({
      label: 'Easy',
      range: '1–9',
      maxNumber: 9,
      minSolutions: 10,
      maxSolutions: Number.POSITIVE_INFINITY,
    });
    expect(DIFFICULTIES.medium).toMatchObject({
      label: 'Medium',
      range: '1–10',
      maxNumber: 10,
      minSolutions: 3,
      maxSolutions: 9,
    });
    expect(DIFFICULTIES.hard).toMatchObject({
      label: 'Hard',
      range: '1–13',
      maxNumber: 13,
      minSolutions: 1,
      maxSolutions: 2,
    });
  });

  it('generates an easy hand with plenty of solution routes', () => {
    expect(generateHand('easy', randomForHands([[1, 1, 2, 8]], 9))).toEqual([
      1, 1, 2, 8,
    ]);
  });

  it('uses Math.random by default', () => {
    const hand = generateHand('easy');

    expect(hand).toHaveLength(4);
    expect([...hand].sort((first, second) => first - second)).toEqual(hand);
    hand.forEach((value) => {
      expect(value).toBeGreaterThanOrEqual(1);
      expect(value).toBeLessThanOrEqual(9);
    });
  });

  it('skips the previous hand and candidates outside the solution range', () => {
    const hand = generateHand(
      'medium',
      randomForHands(
        [
          [1, 1, 2, 6],
          [1, 1, 1, 1],
          [1, 1, 3, 8],
          [1, 1, 3, 4],
        ],
        10,
      ),
      [1, 1, 2, 6],
    );

    expect(hand).toEqual([1, 1, 3, 4]);
  });

  it('accepts hard hands that require a fraction', () => {
    expect(generateHand('hard', randomForHands([[3, 3, 8, 8]], 13))).toEqual([
      3, 3, 8, 8,
    ]);
  });

  it('prefers a fraction-required hard hand over a fallback', () => {
    const hand = generateHand(
      'hard',
      randomForHands(
        [
          [1, 1, 1, 8],
          [1, 1, 1, 8],
          [3, 3, 8, 8],
        ],
        13,
      ),
    );

    expect(hand).toEqual([3, 3, 8, 8]);
  });

  it('falls back to a valid hard hand when no fraction hand appears', () => {
    const hand = generateHand('hard', randomForHands([[1, 1, 1, 8]], 13));

    expect(hand).toEqual([1, 1, 1, 8]);
  });

  it('throws when no valid hand can be generated', () => {
    expect(() => generateHand('hard', () => 0)).toThrow(
      'Unable to generate a solvable hand',
    );
  });
});
