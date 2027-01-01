import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Difficulty, GameAction, GameState, Stats } from 'src/types/game';
import { createGameState, gameReducer } from 'src/utils/game';

import { GameBoard } from '.';

const EMPTY_STATS: Stats = { solved: { easy: 0, medium: 0, hard: 0 } };

function apply(state: GameState, ...actions: GameAction[]): GameState {
  return actions.reduce(gameReducer, state);
}

function makeState(
  hand: readonly number[] = [1, 1, 1, 8],
  difficulty: Difficulty = 'easy',
): GameState {
  return createGameState(difficulty, hand, EMPTY_STATS);
}

function winningState(): GameState {
  return apply(
    makeState(),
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

function setup(state: GameState) {
  const handlers = {
    onSelectTile: vi.fn(),
    onSelectOperator: vi.fn(),
    onUndo: vi.fn(),
    onReset: vi.fn(),
    onHint: vi.fn(),
    onNewPuzzle: vi.fn(),
  };

  render(<GameBoard state={state} {...handlers} />);

  return handlers;
}

describe('GameBoard', () => {
  it('renders the initial board and wires up available actions', async () => {
    const user = userEvent.setup();
    const handlers = setup(makeState());

    expect(
      screen.getByRole('heading', { level: 2, name: 'Make 24' }),
    ).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Tap a tile, choose an operator, then tap another tile.',
    );
    expect(screen.getByRole('status')).toHaveClass('text-slate-500');
    expect(screen.getByText('Moves 0/3')).toBeVisible();

    const tiles = screen.getByRole('group', { name: 'Number tiles' });
    expect(within(tiles).getAllByRole('button', { name: '1' })).toHaveLength(3);
    expect(within(tiles).getByRole('button', { name: '8' })).toBeEnabled();

    for (const operator of ['add', 'subtract', 'multiply', 'divide']) {
      expect(screen.getByRole('button', { name: operator })).toBeDisabled();
    }

    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Hint' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'New puzzle' })).toBeEnabled();
    expect(
      screen.queryByRole('region', { name: 'Your steps' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '8' }));
    expect(handlers.onSelectTile).toHaveBeenCalledWith(4);

    await user.click(screen.getByRole('button', { name: 'New puzzle' }));
    expect(handlers.onNewPuzzle).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(handlers.onUndo).not.toHaveBeenCalled();
  });

  it('shows the selected tile prompt and enables operators', async () => {
    const user = userEvent.setup();
    const state = apply(makeState(), {
      type: 'select-tile',
      tileId: 1,
    });
    const handlers = setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      '1 selected. Choose an operator.',
    );
    expect(screen.getByRole('status')).toHaveClass('text-slate-900');

    const tile = screen.getByRole('button', { name: '8' });
    expect(tile).toBeEnabled();
    await user.click(tile);
    expect(handlers.onSelectTile).toHaveBeenCalledWith(4);

    const add = screen.getByRole('button', { name: 'add' });
    expect(add).toBeEnabled();
    await user.click(add);
    expect(handlers.onSelectOperator).toHaveBeenCalledWith('+');
  });

  it('prompts for the second tile after choosing an operator', () => {
    const state = apply(
      makeState(),
      { type: 'select-tile', tileId: 1 },
      { type: 'select-operator', operator: '+' },
    );
    setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      '1 + … choose a second tile.',
    );
    expect(screen.getByRole('button', { name: 'add' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('highlights a hint and clears action availability appropriately', () => {
    const state = apply(makeState(), { type: 'hint' });
    const handlers = setup(state);

    expect(screen.getByRole('status')).toHaveTextContent('Try 1 + 1 = 2.');
    expect(screen.getByRole('status')).toHaveClass('text-amber-800');
    expect(screen.getAllByRole('button', { name: '1' })[0]).toHaveClass(
      'border-amber-400',
    );
    expect(screen.getByRole('button', { name: 'add' })).toHaveClass(
      'border-amber-400',
    );
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeDisabled();

    screen.getByRole('button', { name: 'Hint' }).click();
    expect(handlers.onHint).toHaveBeenCalledTimes(1);
  });

  it('shows move history and enables undo and reset after a merge', async () => {
    const user = userEvent.setup();
    const state = apply(
      makeState(),
      { type: 'select-tile', tileId: 1 },
      { type: 'select-operator', operator: '+' },
      { type: 'select-tile', tileId: 2 },
    );
    const handlers = setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Tap a tile, choose an operator, then tap another tile.',
    );
    expect(screen.getByText('Moves 1/3')).toBeVisible();

    const history = screen.getByRole('region', { name: 'Your steps' });
    expect(history).toHaveTextContent('1 + 1 = 2');

    const undo = screen.getByRole('button', { name: 'Undo' });
    const reset = screen.getByRole('button', { name: 'Reset' });
    expect(undo).toBeEnabled();
    expect(reset).toBeEnabled();

    await user.click(undo);
    expect(handlers.onUndo).toHaveBeenCalledTimes(1);

    await user.click(reset);
    expect(handlers.onReset).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Hint' }));
    expect(handlers.onHint).toHaveBeenCalledTimes(1);
  });

  it('explains division by zero and keeps the selection active', () => {
    const state = apply(
      makeState([2, 2, 3, 8], 'medium'),
      { type: 'select-tile', tileId: 1 },
      { type: 'select-operator', operator: '-' },
      { type: 'select-tile', tileId: 2 },
      { type: 'select-tile', tileId: 3 },
      { type: 'select-operator', operator: '/' },
      { type: 'select-tile', tileId: 5 },
    );
    setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      "You can't divide by zero. Pick another tile or operator.",
    );
    expect(screen.getByRole('status')).toHaveClass('text-rose-700');
    expect(screen.getByRole('button', { name: '3' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'divide' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Hint' })).toBeEnabled();
  });

  it('explains when no hint can be found', () => {
    setup({ ...makeState(), notice: 'no-solution' });

    expect(screen.getByRole('status')).toHaveTextContent(
      'No solution from here. Undo or reset to try again.',
    );
    expect(screen.getByRole('status')).toHaveClass('text-rose-700');
  });

  it('shows the dead-end state when several tiles remain', () => {
    const state = apply(
      makeState([1, 1, 2, 6], 'medium'),
      { type: 'select-tile', tileId: 1 },
      { type: 'select-operator', operator: '-' },
      { type: 'select-tile', tileId: 2 },
    );
    setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      'No way to reach 24 from there. Undo or reset to try again.',
    );
    expect(screen.getByRole('status')).toHaveClass('text-rose-700');
    expect(screen.getByRole('button', { name: '2' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'add' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Hint' })).toBeDisabled();
  });

  it('shows the wrong-result state when the final tile is not 24', () => {
    const state = apply(
      makeState([1, 1, 2, 6], 'medium'),
      { type: 'select-tile', tileId: 1 },
      { type: 'select-operator', operator: '+' },
      { type: 'select-tile', tileId: 2 },
      { type: 'select-tile', tileId: 3 },
      { type: 'select-operator', operator: '+' },
      { type: 'select-tile', tileId: 5 },
      { type: 'select-tile', tileId: 4 },
      { type: 'select-operator', operator: '+' },
      { type: 'select-tile', tileId: 6 },
    );
    setup(state);

    expect(screen.getByRole('status')).toHaveTextContent(
      'That makes 10, not 24. Undo or reset to try again.',
    );
    expect(screen.getByRole('status')).toHaveClass('text-rose-700');
    expect(screen.getByRole('button', { name: '10' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Reset' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Hint' })).toBeDisabled();
  });

  it('celebrates a win with a solution and a next-puzzle action', async () => {
    const user = userEvent.setup();
    const handlers = setup(winningState());

    expect(screen.getByRole('status')).toHaveTextContent('You made 24!');
    expect(screen.getByRole('status')).toHaveClass('text-emerald-700');

    const heading = screen.getByRole('heading', {
      level: 2,
      name: 'You made 24!',
    });
    expect(heading).toBeVisible();

    const winPanel = screen.getByRole('region', { name: 'You made 24!' });
    expect(winPanel).toHaveTextContent('One solution: (1 + 1 + 1) × 8 = 24');

    expect(screen.getByRole('button', { name: '24' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'multiply' })).toBeDisabled();
    expect(
      screen.queryByRole('button', { name: 'Undo' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Reset' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Hint' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'New puzzle' }),
    ).not.toBeInTheDocument();

    const history = screen.getByRole('region', { name: 'Your steps' });
    expect(within(history).getAllByRole('listitem')).toHaveLength(3);

    await user.click(screen.getByRole('button', { name: '24' }));
    expect(handlers.onSelectTile).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Next puzzle' }));
    expect(handlers.onNewPuzzle).toHaveBeenCalledTimes(1);
  });
});
