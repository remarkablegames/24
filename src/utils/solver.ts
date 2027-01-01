import type {
  ExpressionNode,
  Fraction,
  Operator,
  Solution,
} from '../types/game';
import {
  applyOperator,
  formatFraction,
  isInteger,
  isTwentyFour,
  OPERATOR_SYMBOLS,
} from './fraction';

interface OperandPair<T> {
  operator: Operator;
  left: T;
  right: T;
}

interface SearchValue {
  value: Fraction;
  expression: ExpressionNode;
  key: string;
  usesFraction: boolean;
}

const PRECEDENCE: Record<Operator, number> = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2,
};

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
    expression: { type: 'number', value },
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
    expression: {
      type: 'operation',
      operator,
      left: first.expression,
      right: second.expression,
    },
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
        expression: only.expression,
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

function formatChild(
  node: ExpressionNode,
  parentOperator: Operator,
  isRight: boolean,
): string {
  if (node.type === 'number') {
    return formatFraction(node.value);
  }

  const parentPrecedence = PRECEDENCE[parentOperator];
  const childPrecedence = PRECEDENCE[node.operator];
  let needsParentheses = childPrecedence < parentPrecedence;

  if (!needsParentheses && isRight && childPrecedence === parentPrecedence) {
    needsParentheses = parentOperator === '-' || parentOperator === '/';
  }

  const formatted = formatExpression(node);

  return needsParentheses ? `(${formatted})` : formatted;
}

export function formatExpression(node: ExpressionNode): string {
  if (node.type === 'number') {
    return formatFraction(node.value);
  }

  const left = formatChild(node.left, node.operator, false);
  const right = formatChild(node.right, node.operator, true);

  return `${left} ${OPERATOR_SYMBOLS[node.operator]} ${right}`;
}
