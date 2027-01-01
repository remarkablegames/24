import type {
  Difficulty,
  FaceCard,
  GameAction,
  GameMove,
  GameState,
  GameStatus,
  Operator,
  Solution,
  Stats,
  Tile,
  UndoSnapshot,
} from '../types/game';
import { applyOperator, createFraction, isTwentyFour } from './fraction';
import { findHint } from './hint';
import { hasSolution, solve } from './solver';

const INITIAL_TILE_COUNT = 4;

function getFaceCard(value: number): FaceCard | null {
  switch (value) {
    case 11:
      return 'J';
    case 12:
      return 'Q';
    case 13:
      return 'K';
    default:
      return null;
  }
}

function createInitialTiles(hand: readonly number[]): Tile[] {
  return hand.map((number, index) => ({
    id: index + 1,
    value: createFraction(number),
    face: getFaceCard(number),
    merged: false,
  }));
}

function createSolution(hand: readonly number[]): Solution {
  return solve(hand.map((number) => createFraction(number)))[0];
}

export function createGameState(
  difficulty: Difficulty,
  hand: readonly number[],
  stats: Stats,
): GameState {
  const initialTiles = createInitialTiles(hand);

  return {
    difficulty,
    initialTiles,
    tiles: initialTiles,
    undoStack: [],
    history: [],
    selectedTileId: null,
    selectedOperator: null,
    hint: null,
    notice: null,
    status: 'playing',
    nextTileId: initialTiles.length + 1,
    solution: createSolution(hand),
    stats,
  };
}

function mergeTiles(
  state: GameState,
  first: Tile,
  second: Tile,
  operator: Operator,
): GameState {
  const result = applyOperator(first.value, operator, second.value);

  if (result === null) {
    return {
      ...state,
      hint: null,
      notice: 'divide-by-zero',
    };
  }

  const resultTile: Tile = {
    id: state.nextTileId,
    value: result,
    face: null,
    merged: true,
  };
  const move: GameMove = {
    id: resultTile.id,
    left: first.value,
    operator,
    right: second.value,
    result,
  };
  const tiles = [
    ...state.tiles.filter(
      (tile) => tile.id !== first.id && tile.id !== second.id,
    ),
    resultTile,
  ];
  const history = [...state.history, move];
  const snapshot: UndoSnapshot = {
    tiles: state.tiles,
    history: state.history,
    nextTileId: state.nextTileId,
  };

  let status: GameStatus = 'playing';

  if (tiles.length === 1) {
    status = isTwentyFour(result) ? 'won' : 'failed';
  } else if (!hasSolution(tiles.map((tile) => tile.value))) {
    status = 'failed';
  }

  const stats =
    status === 'won'
      ? {
          solved: state.stats.solved + 1,
          streak: state.stats.streak + 1,
          bestStreak: Math.max(state.stats.bestStreak, state.stats.streak + 1),
        }
      : state.stats;

  return {
    ...state,
    tiles,
    history,
    undoStack: [...state.undoStack, snapshot],
    selectedTileId: null,
    selectedOperator: null,
    hint: null,
    notice: null,
    status,
    nextTileId: state.nextTileId + 1,
    stats,
  };
}

function selectTile(state: GameState, tileId: number): GameState {
  if (state.status !== 'playing') {
    return state;
  }

  const clicked = state.tiles.find((tile) => tile.id === tileId);

  if (clicked === undefined) {
    return state;
  }

  if (state.selectedTileId === null) {
    return {
      ...state,
      selectedTileId: clicked.id,
      hint: null,
      notice: null,
    };
  }

  if (state.selectedTileId === clicked.id) {
    return {
      ...state,
      selectedTileId: null,
      selectedOperator: null,
      hint: null,
      notice: null,
    };
  }

  if (state.selectedOperator === null) {
    return {
      ...state,
      selectedTileId: clicked.id,
      hint: null,
      notice: null,
    };
  }

  const selected = state.tiles.find((tile) => tile.id === state.selectedTileId);

  if (selected === undefined) {
    return state;
  }

  return mergeTiles(state, selected, clicked, state.selectedOperator);
}

function selectOperator(state: GameState, operator: Operator): GameState {
  if (state.status !== 'playing' || state.selectedTileId === null) {
    return state;
  }

  return {
    ...state,
    selectedOperator: state.selectedOperator === operator ? null : operator,
    hint: null,
    notice: null,
  };
}

function showHint(state: GameState): GameState {
  if (state.status !== 'playing') {
    return state;
  }

  const hint = findHint(state.tiles);

  if (hint === null) {
    return {
      ...state,
      selectedTileId: null,
      selectedOperator: null,
      hint: null,
      notice: 'no-solution',
    };
  }

  return {
    ...state,
    selectedTileId: null,
    selectedOperator: null,
    hint,
    notice: null,
  };
}

function undo(state: GameState): GameState {
  if (state.status === 'won' || state.undoStack.length === 0) {
    return state;
  }

  const snapshot = state.undoStack[state.undoStack.length - 1];

  return {
    ...state,
    tiles: snapshot.tiles,
    history: snapshot.history,
    undoStack: state.undoStack.slice(0, -1),
    selectedTileId: null,
    selectedOperator: null,
    hint: null,
    notice: null,
    status: 'playing',
    nextTileId: snapshot.nextTileId,
  };
}

function reset(state: GameState): GameState {
  if (state.status === 'won' || state.history.length === 0) {
    return state;
  }

  return {
    ...state,
    tiles: state.initialTiles,
    undoStack: [],
    history: [],
    selectedTileId: null,
    selectedOperator: null,
    hint: null,
    notice: null,
    status: 'playing',
    nextTileId: INITIAL_TILE_COUNT + 1,
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  if (action.type === 'select-tile') {
    return selectTile(state, action.tileId);
  }

  if (action.type === 'select-operator') {
    return selectOperator(state, action.operator);
  }

  if (action.type === 'hint') {
    return showHint(state);
  }

  if (action.type === 'undo') {
    return undo(state);
  }

  if (action.type === 'reset') {
    return reset(state);
  }

  return createGameState(action.difficulty, action.hand, state.stats);
}
