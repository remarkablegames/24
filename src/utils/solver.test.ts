import { createFraction } from './fraction';
import { hasSolution, solve } from './solver';

function fractions(values: readonly number[]) {
  return values.map((value) => createFraction(value));
}

describe('solver', () => {
  describe('solve', () => {
    it('finds the unique integer solution for 1, 1, 1, 8', () => {
      const solutions = solve(fractions([1, 1, 1, 8]));

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(false);
    });

    it('finds fraction-based solutions for 3, 3, 8, 8', () => {
      const solutions = solve(fractions([3, 3, 8, 8]));

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(true);
    });

    it('finds fraction-based solutions for 1, 5, 5, 5', () => {
      const solutions = solve(fractions([1, 5, 5, 5]));

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(true);
    });

    it('finds solutions involving 10', () => {
      const solutions = solve(fractions([2, 4, 10, 10]));

      expect(solutions.length).toBeGreaterThan(0);
      expect(solutions.every((solution) => solution.usesFraction)).toBe(true);
    });

    it('returns every distinct solution in a stable order', () => {
      const first = solve(fractions([1, 1, 3, 8]));
      const second = solve(fractions([1, 1, 3, 8]));

      expect(first).toHaveLength(76);
      expect(first).toEqual(second);
    });

    it('returns an empty list for an unsolvable hand', () => {
      expect(solve(fractions([1, 1, 1, 1]))).toEqual([]);
    });
  });

  describe('hasSolution', () => {
    it('handles single values and solvable hands', () => {
      expect(hasSolution([createFraction(24)])).toBe(true);
      expect(hasSolution([createFraction(23)])).toBe(false);
      expect(hasSolution(fractions([1, 1, 1, 8]))).toBe(true);
      expect(hasSolution(fractions([3, 3, 8, 8]))).toBe(true);
    });

    it('returns false for unsolvable hands, including zero values', () => {
      expect(hasSolution(fractions([1, 1, 1, 1]))).toBe(false);
      expect(hasSolution(fractions([0, 1, 1, 1]))).toBe(false);
      expect(hasSolution(fractions([2, 6, 0]))).toBe(false);
    });
  });
});
