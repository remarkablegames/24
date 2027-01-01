import type { Fraction, Operator } from '../types/game';
import {
  add,
  applyOperator,
  createFraction,
  divide,
  formatFraction,
  isInteger,
  isTwentyFour,
  multiply,
  OPERATOR_NAMES,
  OPERATOR_SYMBOLS,
  OPERATORS,
  subtract,
} from './fraction';

describe('fraction utilities', () => {
  describe('createFraction', () => {
    it('normalizes fractions and defaults the denominator to 1', () => {
      expect(createFraction(6, 8)).toEqual({ numerator: 3, denominator: 4 });
      expect(createFraction(5)).toEqual({ numerator: 5, denominator: 1 });
      expect(createFraction(-8, 4)).toEqual({
        numerator: -2,
        denominator: 1,
      });
    });

    it('moves a negative sign to the numerator and normalizes zero', () => {
      expect(createFraction(3, -4)).toEqual({
        numerator: -3,
        denominator: 4,
      });
      expect(createFraction(0, 5)).toEqual({
        numerator: 0,
        denominator: 1,
      });
    });

    it('throws when the denominator is zero', () => {
      expect(() => createFraction(1, 0)).toThrow('Denominator cannot be zero');
    });
  });

  describe('arithmetic', () => {
    it('adds, subtracts, multiplies, and divides exactly', () => {
      const half = createFraction(1, 2);
      const third = createFraction(1, 3);
      const twoThirds = createFraction(2, 3);
      const threeQuarters = createFraction(3, 4);
      const fourFifths = createFraction(4, 5);

      expect(add(half, third)).toEqual({
        numerator: 5,
        denominator: 6,
      });
      expect(subtract(half, third)).toEqual({
        numerator: 1,
        denominator: 6,
      });
      expect(multiply(twoThirds, threeQuarters)).toEqual({
        numerator: 1,
        denominator: 2,
      });
      expect(divide(twoThirds, fourFifths)).toEqual({
        numerator: 5,
        denominator: 6,
      });
    });

    it('returns null when dividing by zero', () => {
      expect(divide(createFraction(2, 3), createFraction(0))).toBeNull();
    });
  });

  describe('applyOperator', () => {
    const left = createFraction(6);
    const right = createFraction(3);
    const cases: [Operator, Fraction][] = [
      ['+', createFraction(9)],
      ['-', createFraction(3)],
      ['*', createFraction(18)],
      ['/', createFraction(2)],
    ];

    it.each(cases)('applies %s', (operator, expected) => {
      expect(applyOperator(left, operator, right)).toEqual(expected);
    });

    it('returns null for division by zero', () => {
      expect(applyOperator(left, '/', createFraction(0))).toBeNull();
    });
  });

  describe('predicates and formatting', () => {
    it('checks for integers and the target 24', () => {
      expect(isInteger(createFraction(4))).toBe(true);
      expect(isInteger(createFraction(4, 3))).toBe(false);
      expect(isTwentyFour(createFraction(24))).toBe(true);
      expect(isTwentyFour(createFraction(48, 2))).toBe(true);
      expect(isTwentyFour(createFraction(23))).toBe(false);
    });

    it('formats integers and fractions', () => {
      expect(formatFraction(createFraction(8))).toBe('8');
      expect(formatFraction(createFraction(8, 3))).toBe('8/3');
      expect(formatFraction(createFraction(-1, 3))).toBe('-1/3');
    });

    it('exposes operator metadata', () => {
      expect(OPERATORS).toEqual(['+', '-', '*', '/']);
      expect(OPERATOR_SYMBOLS).toEqual({
        '+': '+',
        '-': '−',
        '*': '×',
        '/': '÷',
      });
      expect(OPERATOR_NAMES).toEqual({
        '+': 'add',
        '-': 'subtract',
        '*': 'multiply',
        '/': 'divide',
      });
    });
  });
});
