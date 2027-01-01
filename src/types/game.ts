export type Difficulty = 'easy' | 'hard' | 'medium';

export type Operator = '+' | '-' | '*' | '/';

export interface Fraction {
  numerator: number;
  denominator: number;
}

export type ExpressionNode =
  | {
      type: 'number';
      value: Fraction;
    }
  | {
      type: 'operation';
      operator: Operator;
      left: ExpressionNode;
      right: ExpressionNode;
    };

export interface Solution {
  expression: ExpressionNode;
  usesFraction: boolean;
}

export type FaceCard = 'J' | 'K' | 'Q';

export interface Tile {
  id: number;
  value: Fraction;
  face: FaceCard | null;
  merged: boolean;
}

export interface GameMove {
  id: number;
  left: Fraction;
  operator: Operator;
  right: Fraction;
  result: Fraction;
}

export interface Hint {
  leftId: number;
  rightId: number;
  leftValue: Fraction;
  rightValue: Fraction;
  operator: Operator;
  result: Fraction;
}

export type GameStatus = 'failed' | 'playing' | 'won';

export type GameNotice = 'divide-by-zero' | 'no-solution';

export interface Stats {
  solved: number;
  streak: number;
  bestStreak: number;
}

export interface UndoSnapshot {
  tiles: Tile[];
  history: GameMove[];
  nextTileId: number;
}

export interface GameState {
  difficulty: Difficulty;
  initialTiles: Tile[];
  tiles: Tile[];
  undoStack: UndoSnapshot[];
  history: GameMove[];
  selectedTileId: number | null;
  selectedOperator: Operator | null;
  hint: Hint | null;
  notice: GameNotice | null;
  status: GameStatus;
  nextTileId: number;
  solution: Solution;
  stats: Stats;
}

export type GameAction =
  | {
      type: 'select-tile';
      tileId: number;
    }
  | {
      type: 'select-operator';
      operator: Operator;
    }
  | {
      type: 'hint';
    }
  | {
      type: 'undo';
    }
  | {
      type: 'reset';
    }
  | {
      type: 'new-round';
      difficulty: Difficulty;
      hand: number[];
    };

export type Random = () => number;
