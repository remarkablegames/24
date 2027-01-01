import type { Fraction, Operator } from '../types/game';

export const OPERATORS: readonly Operator[] = ['+', '-', '*', '/'];

export const OPERATOR_SYMBOLS: Record<Operator, string> = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

export const OPERATOR_NAMES: Record<Operator, string> = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide',
};

function greatestCommonDivisor(first: number, second: number): number {
  let left = Math.abs(first);
  let right = Math.abs(second);

  while (right !== 0) {
    const remainder = left % right;
    left = right;
    right = remainder;
  }

  return left;
}

export function createFraction(numerator: number, denominator = 1): Fraction {
  if (denominator === 0) {
    throw new RangeError('Denominator cannot be zero');
  }

  const sign = denominator < 0 ? -1 : 1;
  const divisor = greatestCommonDivisor(numerator, denominator);

  return {
    numerator: (sign * numerator) / divisor,
    denominator: (sign * denominator) / divisor,
  };
}

export function add(left: Fraction, right: Fraction): Fraction {
  return createFraction(
    left.numerator * right.denominator + right.numerator * left.denominator,
    left.denominator * right.denominator,
  );
}

export function subtract(left: Fraction, right: Fraction): Fraction {
  return createFraction(
    left.numerator * right.denominator - right.numerator * left.denominator,
    left.denominator * right.denominator,
  );
}

export function multiply(left: Fraction, right: Fraction): Fraction {
  return createFraction(
    left.numerator * right.numerator,
    left.denominator * right.denominator,
  );
}

export function divide(left: Fraction, right: Fraction): Fraction | null {
  if (right.numerator === 0) {
    return null;
  }

  return createFraction(
    left.numerator * right.denominator,
    left.denominator * right.numerator,
  );
}

export function applyOperator(
  left: Fraction,
  operator: Operator,
  right: Fraction,
): Fraction | null {
  switch (operator) {
    case '+':
      return add(left, right);
    case '-':
      return subtract(left, right);
    case '*':
      return multiply(left, right);
    case '/':
      return divide(left, right);
  }
}

export function isInteger(value: Fraction): boolean {
  return value.denominator === 1;
}

export function isTwentyFour(value: Fraction): boolean {
  return value.numerator === 24 * value.denominator;
}

export function formatFraction(value: Fraction): string {
  if (value.denominator === 1) {
    return String(value.numerator);
  }

  return `${String(value.numerator)}/${String(value.denominator)}`;
}
