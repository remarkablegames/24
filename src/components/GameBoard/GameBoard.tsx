import type { GameState, Operator } from 'src/types/game';
import {
  formatFraction,
  OPERATOR_SYMBOLS,
  OPERATORS,
} from 'src/utils/fraction';
import { formatExpression } from 'src/utils/solver';

import { NumberTile } from '../NumberTile';
import { OperatorButton } from '../OperatorButton';

interface GameBoardProps {
  state: GameState;
  onSelectTile: (tileId: number) => void;
  onSelectOperator: (operator: Operator) => void;
  onUndo: () => void;
  onReset: () => void;
  onHint: () => void;
  onNewPuzzle: () => void;
}

const secondaryButtonClasses =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-700';

const primaryButtonClasses =
  'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-transparent bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-800 focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none dark:bg-emerald-400 dark:text-emerald-950 dark:hover:bg-emerald-300';

function getPrompt(state: GameState): string {
  const { hint, notice, selectedOperator, selectedTileId, status, tiles } =
    state;

  if (status === 'won') {
    return 'You made 24!';
  }

  if (status === 'failed') {
    if (tiles.length === 1) {
      return `That makes ${formatFraction(tiles[0].value)}, not 24. Undo or reset to try again.`;
    }

    return 'No way to reach 24 from there. Undo or reset to try again.';
  }

  if (notice === 'divide-by-zero') {
    return "You can't divide by zero. Pick another tile or operator.";
  }

  if (notice === 'no-solution') {
    return 'No solution from here. Undo or reset to try again.';
  }

  if (hint !== null) {
    return `Try ${formatFraction(hint.leftValue)} ${OPERATOR_SYMBOLS[hint.operator]} ${formatFraction(hint.rightValue)} = ${formatFraction(hint.result)}.`;
  }

  if (selectedTileId !== null) {
    const selectedValue = tiles
      .filter((tile) => tile.id === selectedTileId)
      .map((tile) => formatFraction(tile.value))
      .join('');

    if (selectedOperator !== null) {
      return `${selectedValue} ${OPERATOR_SYMBOLS[selectedOperator]} … choose a second tile.`;
    }

    return `${selectedValue} selected. Choose an operator.`;
  }

  return 'Tap a tile, choose an operator, then tap another tile.';
}

function getPromptTone(state: GameState): string {
  if (state.status === 'won') {
    return 'text-emerald-700 dark:text-emerald-300';
  }

  if (state.status === 'failed' || state.notice !== null) {
    return 'text-rose-700 dark:text-rose-300';
  }

  if (state.hint !== null) {
    return 'text-amber-800 dark:text-amber-200';
  }

  if (state.selectedTileId !== null) {
    return 'text-slate-900 dark:text-slate-100';
  }

  return 'text-slate-500 dark:text-slate-400';
}

function UndoIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function HintIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

export function GameBoard({
  state,
  onSelectTile,
  onSelectOperator,
  onUndo,
  onReset,
  onHint,
  onNewPuzzle,
}: GameBoardProps) {
  const {
    hint,
    history,
    selectedOperator,
    selectedTileId,
    solution,
    status,
    tiles,
    undoStack,
  } = state;
  const isPlaying = status === 'playing';
  const isWon = status === 'won';
  const canUndo = !isWon && undoStack.length > 0;
  const canReset = !isWon && history.length > 0;
  const canHint = isPlaying;
  const prompt = getPrompt(state);
  const promptTone = getPromptTone(state);
  const operatorsDisabled = !isPlaying || selectedTileId === null;

  return (
    <section
      aria-labelledby="board-heading"
      className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/85 p-4 shadow-[0_24px_70px_-32px_rgba(15,23,42,0.45)] backdrop-blur-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900/85 dark:shadow-none"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="board-heading"
          className="text-sm font-bold tracking-[0.2em] text-slate-400 uppercase dark:text-slate-500"
        >
          Make 24
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-sm font-semibold text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-400">
          Moves {history.length}/3
        </span>
      </div>

      <p
        aria-live="polite"
        className={`mt-3 min-h-10 text-center text-sm font-medium sm:text-base ${promptTone}`}
        role="status"
      >
        {prompt}
      </p>

      <div
        aria-label="Number tiles"
        className="mt-3 flex min-h-32 flex-wrap items-center justify-center gap-2 rounded-3xl border border-slate-200/80 bg-slate-50/80 p-4 sm:min-h-44 sm:gap-4 sm:p-6 dark:border-slate-800 dark:bg-slate-950/40"
        role="group"
      >
        {tiles.map((tile) => (
          <NumberTile
            key={tile.id}
            disabled={!isPlaying}
            hinted={
              hint !== null &&
              (hint.leftId === tile.id || hint.rightId === tile.id)
            }
            selected={selectedTileId === tile.id}
            tile={tile}
            onSelect={onSelectTile}
          />
        ))}
      </div>

      <div
        aria-label="Operators"
        className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        role="group"
      >
        {OPERATORS.map((operator) => (
          <OperatorButton
            key={operator}
            disabled={operatorsDisabled}
            hinted={hint?.operator === operator}
            operator={operator}
            selected={selectedOperator === operator}
            onSelect={onSelectOperator}
          />
        ))}
      </div>

      {isWon ? (
        <div
          aria-labelledby="win-heading"
          className="mt-5 flex flex-col gap-4 rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-teal-50 to-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-800/60 dark:from-emerald-950/60 dark:via-teal-950/40 dark:to-slate-900"
          role="region"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm dark:bg-emerald-400 dark:text-emerald-950"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                viewBox="0 0 24 24"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </span>
            <div>
              <h2
                id="win-heading"
                className="text-base font-bold text-emerald-950 sm:text-lg dark:text-emerald-50"
              >
                You made 24!
              </h2>
              <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-100/80">
                One solution:{' '}
                <span className="font-semibold text-emerald-950 dark:text-emerald-50">
                  {formatExpression(solution.expression)} = 24
                </span>
              </p>
            </div>
          </div>
          <button
            className={primaryButtonClasses}
            type="button"
            onClick={onNewPuzzle}
          >
            Next puzzle
            <ArrowIcon />
          </button>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button
            className={secondaryButtonClasses}
            disabled={!canUndo}
            type="button"
            onClick={onUndo}
          >
            <UndoIcon />
            Undo
          </button>
          <button
            className={secondaryButtonClasses}
            disabled={!canReset}
            type="button"
            onClick={onReset}
          >
            <ResetIcon />
            Reset
          </button>
          <button
            className={secondaryButtonClasses}
            disabled={!canHint}
            type="button"
            onClick={onHint}
          >
            <HintIcon />
            Hint
          </button>
          <button
            className={primaryButtonClasses}
            type="button"
            onClick={onNewPuzzle}
          >
            <PlusIcon />
            New puzzle
          </button>
        </div>
      )}

      {history.length > 0 && (
        <section
          aria-labelledby="history-heading"
          className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800"
        >
          <h2
            id="history-heading"
            className="text-sm font-bold tracking-[0.18em] text-slate-400 uppercase dark:text-slate-500"
          >
            Your steps
          </h2>
          <ol className="mt-2 flex flex-col gap-1.5">
            {history.map((move, index) => (
              <li
                key={move.id}
                className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-400">
                  {index + 1}
                </span>
                <span className="font-medium tabular-nums">
                  {formatFraction(move.left)} {OPERATOR_SYMBOLS[move.operator]}{' '}
                  {formatFraction(move.right)} ={' '}
                  <strong className="font-bold text-slate-900 dark:text-white">
                    {formatFraction(move.result)}
                  </strong>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </section>
  );
}
