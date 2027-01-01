import type { ExpressionNode } from '../types/game';
import { createFraction } from './fraction';
import { formatExpression, hasSolution, solve } from './solver';

function number(value: number, denominator = 1): ExpressionNode {
  return { type: 'number', value: createFraction(value, denominator) };
}

function operation(
  operator: '+' | '-' | '*' | '/',
  left: ExpressionNode,
  right: ExpressionNode,
): ExpressionNode {
  return { type: 'operation', operator, left, right };
}

describe('solver', () => {
  describe('solve', () => {
    it('finds the unique integer solution for 1, 1, 1, 8', () => {
      const solutions = solve(
        [1, 1, 1, 8].map((value) => createFraction(value)),
      );

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(false);
      expect(formatExpression(solutions[0].expression)).toBe('(1 + 1 + 1) × 8');
    });

    it('finds fraction-based solutions for 3, 3, 8, 8', () => {
      const solutions = solve(
        [3, 3, 8, 8].map((value) => createFraction(value)),
      );

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(true);
      expect(formatExpression(solutions[0].expression)).toBe('8 ÷ (3 − 8 ÷ 3)');
    });

    it('finds fraction-based solutions for 1, 5, 5, 5', () => {
      const solutions = solve(
        [1, 5, 5, 5].map((value) => createFraction(value)),
      );

      expect(solutions).toHaveLength(1);
      expect(solutions[0].usesFraction).toBe(true);
      expect(formatExpression(solutions[0].expression)).toBe('(5 − 1 ÷ 5) × 5');
    });

    it('finds solutions involving 10', () => {
      const solutions = solve(
        [2, 4, 10, 10].map((value) => createFraction(value)),
      );

      expect(solutions.length).toBeGreaterThan(0);
      expect(solutions.every((solution) => solution.usesFraction)).toBe(true);
      expect(
        solutions.map((solution) => formatExpression(solution.expression)),
      ).toContain('(4 ÷ 10 + 2) × 10');
    });

    it('returns every distinct solution in a stable order', () => {
      const first = solve([1, 1, 3, 8].map((value) => createFraction(value)));
      const second = solve([1, 1, 3, 8].map((value) => createFraction(value)));

      expect(first).toHaveLength(76);
      expect(
        first.map((solution) => formatExpression(solution.expression)),
      ).toEqual(
        second.map((solution) => formatExpression(solution.expression)),
      );
    });

    it('returns an empty list for an unsolvable hand', () => {
      expect(solve([1, 1, 1, 1].map((value) => createFraction(value)))).toEqual(
        [],
      );
    });
  });

  describe('hasSolution', () => {
    it('handles single values and solvable hands', () => {
      expect(hasSolution([createFraction(24)])).toBe(true);
      expect(hasSolution([createFraction(23)])).toBe(false);
      expect(
        hasSolution([1, 1, 1, 8].map((value) => createFraction(value))),
      ).toBe(true);
      expect(
        hasSolution([3, 3, 8, 8].map((value) => createFraction(value))),
      ).toBe(true);
    });

    it('returns false for unsolvable hands, including zero values', () => {
      expect(
        hasSolution([1, 1, 1, 1].map((value) => createFraction(value))),
      ).toBe(false);
      expect(
        hasSolution([0, 1, 1, 1].map((value) => createFraction(value))),
      ).toBe(false);
      expect(hasSolution([2, 6, 0].map((value) => createFraction(value)))).toBe(
        false,
      );
    });
  });

  describe('formatExpression', () => {
    it('formats numbers, fractions, and basic operations', () => {
      expect(formatExpression(number(8))).toBe('8');
      expect(formatExpression(number(8, 3))).toBe('8/3');
      expect(formatExpression(operation('+', number(1), number(2)))).toBe(
        '1 + 2',
      );
      expect(formatExpression(operation('/', number(8), number(3)))).toBe(
        '8 ÷ 3',
      );
    });

    it('adds parentheses when a child has lower precedence', () => {
      expect(
        formatExpression(
          operation('*', operation('+', number(1), number(2)), number(3)),
        ),
      ).toBe('(1 + 2) × 3');
      expect(
        formatExpression(
          operation('*', number(1), operation('+', number(2), number(3))),
        ),
      ).toBe('1 × (2 + 3)');
      expect(
        formatExpression(
          operation('/', number(1), operation('+', number(2), number(3))),
        ),
      ).toBe('1 ÷ (2 + 3)');
    });

    it('keeps or adds parentheses for equal-precedence right children', () => {
      expect(
        formatExpression(
          operation('-', number(1), operation('-', number(2), number(3))),
        ),
      ).toBe('1 − (2 − 3)');
      expect(
        formatExpression(
          operation('-', number(1), operation('+', number(2), number(3))),
        ),
      ).toBe('1 − (2 + 3)');
      expect(
        formatExpression(
          operation('/', number(1), operation('/', number(2), number(3))),
        ),
      ).toBe('1 ÷ (2 ÷ 3)');
      expect(
        formatExpression(
          operation('/', number(1), operation('*', number(2), number(3))),
        ),
      ).toBe('1 ÷ (2 × 3)');
      expect(
        formatExpression(
          operation('+', number(1), operation('-', number(2), number(3))),
        ),
      ).toBe('1 + 2 − 3');
      expect(
        formatExpression(
          operation('*', number(1), operation('/', number(2), number(3))),
        ),
      ).toBe('1 × 2 ÷ 3');
    });

    it('does not parenthesize equal- or higher-precedence children on the left', () => {
      expect(
        formatExpression(
          operation('*', operation('/', number(8), number(2)), number(3)),
        ),
      ).toBe('8 ÷ 2 × 3');
      expect(
        formatExpression(
          operation('+', operation('/', number(8), number(2)), number(3)),
        ),
      ).toBe('8 ÷ 2 + 3');
    });
  });
});
