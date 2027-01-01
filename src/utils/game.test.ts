import type { GameAction, GameState, Stats, Tile } from '../types/game';
import { createFraction } from './fraction';
import { createGameState, gameReducer } from './game';

const EMPTY_STATS: Stats = { solved: 0, streak: 0, bestStreak: 0 };

function apply(state: GameState, ...actions: GameAction[]): GameState {
  return actions.reduce(gameReducer, state);
}

function playWinningMoves(state: GameState): GameState {
  return apply(
    state,
    { type: 'select-tile', tileId: 1 },
    { type: 'select-operator', operator: '+' },
    { type: 'select-tile', tileId: 2 },
    { type: 'select-tile', tileId: 3 },
    { type: 'select-operator', operator: '+' },
    { type: 'select-tile', tileId: 5 },
    { type: 'select-tile', tileId: 4 },
    { type: 'select-operator', operator: '*' },
    { type: 'select-tile', tileId: 6 },
  );
}

describe('game state', () => {
  describe('createGameState', () => {
    it('builds a fresh round with face cards represented in hard mode', () => {
      const state = createGameState('hard', [10, 11, 12, 13], EMPTY_STATS);

      expect(state.difficulty).toBe('hard');
      expect(state.tiles).toHaveLength(4);
      expect(state.tiles.map((tile) => tile.id)).toEqual([1, 2, 3, 4]);
      expect(state.tiles.map((tile) => tile.face)).toEqual([
        null,
        'J',
        'Q',
        'K',
      ]);
      expect(state.tiles.map((tile) => tile.value)).toEqual(
        [10, 11, 12, 13].map((value) => createFraction(value)),
      );
      expect(state.tiles.every((tile) => !tile.merged)).toBe(true);
      expect(state.initialTiles).toBe(state.tiles);
      expect(state.undoStack).toEqual([]);
      expect(state.history).toEqual([]);
      expect(state.selectedTileId).toBeNull();
      expect(state.selectedOperator).toBeNull();
      expect(state.hint).toBeNull();
      expect(state.notice).toBeNull();
      expect(state.status).toBe('playing');
      expect(state.nextTileId).toBe(5);
      expect(state.solution.expression.type).toBe('operation');
      expect(state.stats).toBe(EMPTY_STATS);
    });
  });

  describe('selecting tiles', () => {
    it('selects, switches, and deselects tiles', () => {
      let state = createGameState('medium', [2, 2, 3, 8], EMPTY_STATS);

      state = gameReducer(state, { type: 'select-tile', tileId: 1 });
      expect(state.selectedTileId).toBe(1);
      expect(state.hint).toBeNull();
      expect(state.notice).toBeNull();

      state = gameReducer(state, { type: 'select-tile', tileId: 2 });
      expect(state.selectedTileId).toBe(2);

      state = gameReducer(state, { type: 'select-tile', tileId: 2 });
      expect(state.selectedTileId).toBeNull();
      expect(state.selectedOperator).toBeNull();
    });

    it('clears a hint and notice when selecting a tile', () => {
      let state = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);

      state = gameReducer(state, { type: 'hint' });
      expect(state.hint).not.toBeNull();

      state = gameReducer(state, { type: 'select-tile', tileId: 1 });
      expect(state.hint).toBeNull();

      state = { ...state, notice: 'divide-by-zero' };
      state = gameReducer(state, { type: 'select-tile', tileId: 2 });
      expect(state.notice).toBeNull();
      expect(state.selectedTileId).toBe(2);
    });

    it('ignores unknown tiles, non-playing states, and stale selections', () => {
      const state = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);

      expect(gameReducer(state, { type: 'select-tile', tileId: 99 })).toBe(
        state,
      );

      const won = playWinningMoves(state);
      expect(gameReducer(won, { type: 'select-tile', tileId: 1 })).toBe(won);

      const stale: GameState = {
        ...state,
        selectedTileId: 99,
        selectedOperator: '+',
      };
      expect(gameReducer(stale, { type: 'select-tile', tileId: 1 })).toBe(
        stale,
      );
    });
  });

  describe('selecting operators', () => {
    it('toggles and switches operators once a tile is selected', () => {
      let state = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);

      expect(
        gameReducer(state, { type: 'select-operator', operator: '+' }),
      ).toBe(state);

      state = gameReducer(state, { type: 'select-tile', tileId: 1 });
      state = gameReducer(state, {
        type: 'select-operator',
        operator: '+',
      });
      expect(state.selectedOperator).toBe('+');

      state = gameReducer(state, {
        type: 'select-operator',
        operator: '+',
      });
      expect(state.selectedOperator).toBeNull();

      state = gameReducer(state, {
        type: 'select-operator',
        operator: '-',
      });
      expect(state.selectedOperator).toBe('-');

      state = {
        ...state,
        notice: 'divide-by-zero',
        hint: null,
      };
      state = gameReducer(state, {
        type: 'select-operator',
        operator: '*',
      });
      expect(state.selectedOperator).toBe('*');
      expect(state.notice).toBeNull();
    });

    it('ignores operator selection after the round has ended', () => {
      const state = playWinningMoves(
        createGameState('easy', [1, 1, 1, 8], EMPTY_STATS),
      );

      expect(
        gameReducer(state, { type: 'select-operator', operator: '+' }),
      ).toBe(state);
    });
  });

  describe('merging tiles', () => {
    it('combines tiles and tracks the history and undo snapshot', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);

      const state = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
      );

      expect(state.tiles).toEqual([
        {
          id: 3,
          value: createFraction(1),
          face: null,
          merged: false,
        },
        {
          id: 4,
          value: createFraction(8),
          face: null,
          merged: false,
        },
        {
          id: 5,
          value: createFraction(2),
          face: null,
          merged: true,
        },
      ]);
      expect(state.history).toEqual([
        {
          id: 5,
          left: createFraction(1),
          operator: '+',
          right: createFraction(1),
          result: createFraction(2),
        },
      ]);
      expect(state.undoStack).toEqual([
        {
          tiles: initial.tiles,
          history: [],
          nextTileId: 5,
        },
      ]);
      expect(state.selectedTileId).toBeNull();
      expect(state.selectedOperator).toBeNull();
      expect(state.hint).toBeNull();
      expect(state.notice).toBeNull();
      expect(state.status).toBe('playing');
      expect(state.nextTileId).toBe(6);
      expect(state.stats).toBe(EMPTY_STATS);
    });

    it('wins on 24 and updates solved and streak stats', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      const half = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
      );
      const twoLeft = apply(
        half,
        { type: 'select-tile', tileId: 3 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 5 },
      );

      expect(twoLeft.status).toBe('playing');
      expect(twoLeft.tiles.map((tile) => tile.id)).toEqual([4, 6]);

      const won = apply(
        twoLeft,
        { type: 'select-tile', tileId: 4 },
        { type: 'select-operator', operator: '*' },
        { type: 'select-tile', tileId: 6 },
      );

      expect(won.status).toBe('won');
      expect(won.tiles).toEqual([
        {
          id: 7,
          value: createFraction(24),
          face: null,
          merged: true,
        },
      ]);
      expect(won.history).toHaveLength(3);
      expect(won.nextTileId).toBe(8);
      expect(won.stats).toEqual({
        solved: 1,
        streak: 1,
        bestStreak: 1,
      });
      expect(won.solution).toBe(initial.solution);
    });

    it('keeps a higher best streak while incrementing the current streak', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], {
        solved: 5,
        streak: 2,
        bestStreak: 7,
      });

      const won = playWinningMoves(initial);

      expect(won.stats).toEqual({
        solved: 6,
        streak: 3,
        bestStreak: 7,
      });
    });

    it('fails when no route to 24 remains with several tiles left', () => {
      const initial = createGameState('medium', [1, 1, 2, 6], EMPTY_STATS);

      const failed = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '-' },
        { type: 'select-tile', tileId: 2 },
      );

      expect(failed.status).toBe('failed');
      expect(failed.tiles.map((tile) => tile.value)).toEqual([
        createFraction(2),
        createFraction(6),
        createFraction(0),
      ]);
      expect(failed.selectedTileId).toBeNull();
      expect(failed.selectedOperator).toBeNull();
      expect(failed.hint).toBeNull();
      expect(failed.notice).toBeNull();
      expect(failed.stats).toBe(EMPTY_STATS);
    });

    it('fails when the final tile is not 24', () => {
      let state = createGameState('medium', [1, 1, 2, 6], EMPTY_STATS);

      state = apply(
        state,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
        { type: 'select-tile', tileId: 3 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 5 },
      );

      expect(state.status).toBe('playing');
      expect(state.tiles.map((tile) => tile.value)).toEqual([
        createFraction(6),
        createFraction(4),
      ]);

      state = apply(
        state,
        { type: 'select-tile', tileId: 4 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 6 },
      );

      expect(state.status).toBe('failed');
      expect(state.tiles).toEqual([
        {
          id: 7,
          value: createFraction(10),
          face: null,
          merged: true,
        },
      ]);
      expect(state.stats).toBe(EMPTY_STATS);
    });

    it('rejects division by zero without changing the board', () => {
      let state = createGameState('medium', [2, 2, 3, 8], EMPTY_STATS);

      state = apply(
        state,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '-' },
        { type: 'select-tile', tileId: 2 },
      );
      expect(state.status).toBe('playing');

      const before = state;
      state = apply(
        state,
        { type: 'select-tile', tileId: 3 },
        { type: 'select-operator', operator: '/' },
        { type: 'select-tile', tileId: 5 },
      );

      expect(state.notice).toBe('divide-by-zero');
      expect(state.hint).toBeNull();
      expect(state.selectedTileId).toBe(3);
      expect(state.selectedOperator).toBe('/');
      expect(state.tiles).toBe(before.tiles);
      expect(state.history).toBe(before.history);
      expect(state.undoStack).toBe(before.undoStack);
      expect(state.status).toBe('playing');
    });
  });

  describe('hints', () => {
    it('shows a hint and clears the current selection', () => {
      let state = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);

      state = apply(
        state,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'hint' },
      );

      expect(state.hint).toEqual({
        leftId: 1,
        rightId: 2,
        leftValue: createFraction(1),
        rightValue: createFraction(1),
        operator: '+',
        result: createFraction(2),
      });
      expect(state.selectedTileId).toBeNull();
      expect(state.selectedOperator).toBeNull();
      expect(state.notice).toBeNull();
    });

    it('reports when no hint is available', () => {
      const base = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      const deadTiles: Tile[] = [1, 2, 3, 4].map((id) => ({
        id,
        value: createFraction(1),
        face: null,
        merged: false,
      }));
      const state = gameReducer(
        {
          ...base,
          tiles: deadTiles,
          selectedTileId: 1,
          selectedOperator: '+',
        },
        { type: 'hint' },
      );

      expect(state.hint).toBeNull();
      expect(state.notice).toBe('no-solution');
      expect(state.selectedTileId).toBeNull();
      expect(state.selectedOperator).toBeNull();
    });

    it('ignores hints after the round has ended', () => {
      const won = playWinningMoves(
        createGameState('easy', [1, 1, 1, 8], EMPTY_STATS),
      );

      expect(gameReducer(won, { type: 'hint' })).toBe(won);
    });
  });

  describe('undo and reset', () => {
    it('ignores undo when there is no snapshot or the round is won', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      expect(gameReducer(initial, { type: 'undo' })).toBe(initial);

      const won = playWinningMoves(initial);
      expect(gameReducer(won, { type: 'undo' })).toBe(won);
    });

    it('undoes the last merge and restores the playing state', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      const afterMerge = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
      );

      const undone = gameReducer(afterMerge, { type: 'undo' });

      expect(undone).toEqual(initial);
    });

    it('undoes a failed move back to the previous board', () => {
      const initial = createGameState('medium', [1, 1, 2, 6], EMPTY_STATS);
      const afterFirstMerge = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
      );
      const failed = apply(
        afterFirstMerge,
        { type: 'select-tile', tileId: 3 },
        { type: 'select-operator', operator: '-' },
        { type: 'select-tile', tileId: 4 },
      );

      expect(failed.status).toBe('failed');

      const undone = gameReducer(failed, { type: 'undo' });

      expect(undone).toEqual(afterFirstMerge);
      expect(undone.status).toBe('playing');
    });

    it('ignores reset when no moves have been made or the round is won', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      expect(gameReducer(initial, { type: 'reset' })).toBe(initial);

      const won = playWinningMoves(initial);
      expect(gameReducer(won, { type: 'reset' })).toBe(won);
    });

    it('resets the board, history, and selection after moves', () => {
      const initial = createGameState('easy', [1, 1, 1, 8], EMPTY_STATS);
      const afterMerge = apply(
        initial,
        { type: 'select-tile', tileId: 1 },
        { type: 'select-operator', operator: '+' },
        { type: 'select-tile', tileId: 2 },
        { type: 'select-tile', tileId: 3 },
        { type: 'select-operator', operator: '*' },
      );

      const reset = gameReducer(afterMerge, { type: 'reset' });

      expect(reset).toEqual(initial);
    });
  });

  describe('new rounds', () => {
    it('starts a new round with a new difficulty while keeping stats', () => {
      const stats: Stats = { solved: 3, streak: 2, bestStreak: 5 };
      const previous = apply(createGameState('medium', [1, 1, 1, 8], stats), {
        type: 'select-tile',
        tileId: 1,
      });

      const next = gameReducer(previous, {
        type: 'new-round',
        difficulty: 'hard',
        hand: [10, 11, 12, 13],
      });

      expect(next).toEqual(createGameState('hard', [10, 11, 12, 13], stats));
    });
  });
});
