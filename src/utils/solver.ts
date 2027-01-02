import type { Fraction, Operator, Solution } from '../types/game';
import {
  applyOperator,
  formatFraction,
  isInteger,
  isTwentyFour,
} from './fraction';

interface OperandPair<T> {
  operator: Operator;
  left: T;
  right: T;
}

interface SearchValue {
  value: Fraction;
  key: string;
  usesFraction: boolean;
}

function operandPairs<T>(left: T, right: T): OperandPair<T>[] {
  return [
    { operator: '+', left, right },
    { operator: '-', left, right },
    { operator: '-', left: right, right: left },
    { operator: '*', left, right },
    { operator: '/', left, right },
    { operator: '/', left: right, right: left },
  ];
}

export function hasSolution(values: readonly Fraction[]): boolean {
  if (values.length === 1) {
    return isTwentyFour(values[0]);
  }

  for (let firstIndex = 0; firstIndex < values.length; firstIndex += 1) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < values.length;
      secondIndex += 1
    ) {
      const left = values[firstIndex];
      const right = values[secondIndex];
      const rest = values.filter(
        (_, index) => index !== firstIndex && index !== secondIndex,
      );

      for (const pair of operandPairs(left, right)) {
        const result = applyOperator(pair.left, pair.operator, pair.right);

        if (result === null) {
          continue;
        }

        if (hasSolution([...rest, result])) {
          return true;
        }
      }
    }
  }

  return false;
}

function createSearchValue(value: Fraction): SearchValue {
  return {
    value,
    key: formatFraction(value),
    usesFraction: !isInteger(value),
  };
}

function createResultValue(
  operator: Operator,
  left: SearchValue,
  right: SearchValue,
  value: Fraction,
): SearchValue {
  let first = left;
  let second = right;

  if (operator === '+' || operator === '*') {
    if (first.key > second.key) {
      first = right;
      second = left;
    }
  }

  return {
    value,
    key: `(${first.key}${operator}${second.key})`,
    usesFraction: left.usesFraction || right.usesFraction || !isInteger(value),
  };
}

function collectSolutions(
  values: readonly SearchValue[],
  found: Map<string, Solution>,
): void {
  if (values.length === 1) {
    const only = values[0];

    if (isTwentyFour(only.value)) {
      found.set(only.key, {
        usesFraction: only.usesFraction,
      });
    }

    return;
  }

  for (let firstIndex = 0; firstIndex < values.length; firstIndex += 1) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < values.length;
      secondIndex += 1
    ) {
      const left = values[firstIndex];
      const right = values[secondIndex];
      const rest = values.filter(
        (_, index) => index !== firstIndex && index !== secondIndex,
      );

      for (const pair of operandPairs(left, right)) {
        const result = applyOperator(
          pair.left.value,
          pair.operator,
          pair.right.value,
        );

        if (result === null) {
          continue;
        }

        const next = createResultValue(
          pair.operator,
          pair.left,
          pair.right,
          result,
        );

        collectSolutions([...rest, next], found);
      }
    }
  }
}

export function solve(values: readonly Fraction[]): Solution[] {
  const found = new Map<string, Solution>();

  collectSolutions(values.map(createSearchValue), found);

  return [...found.entries()]
    .sort(([firstKey], [secondKey]) => firstKey.localeCompare(secondKey))
    .map(([, solution]) => solution);
}
