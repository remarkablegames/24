import type { Operator } from 'src/types/game';
import { OPERATOR_NAMES, OPERATOR_SYMBOLS } from 'src/utils/fraction';
import { deselect, focus, select } from 'websfx';

interface OperatorButtonProps {
  operator: Operator;
  selected: boolean;
  hinted: boolean;
  disabled: boolean;
  onSelect: (operator: Operator) => void;
}

export function OperatorButton({
  operator,
  selected,
  hinted,
  disabled,
  onSelect,
}: OperatorButtonProps) {
  const stateClasses = selected
    ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg shadow-emerald-600/25 dark:border-emerald-400 dark:bg-emerald-400 dark:text-emerald-950 dark:shadow-none'
    : hinted
      ? 'border-amber-400 bg-amber-50 text-amber-800 ring-4 ring-amber-400/25 dark:border-amber-400 dark:bg-amber-400/10 dark:text-amber-200'
      : 'border-slate-200 bg-white text-slate-700 shadow-sm enabled:hover:-translate-y-0.5 enabled:hover:border-emerald-400 enabled:hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:enabled:hover:border-emerald-400 dark:enabled:hover:text-emerald-300';

  return (
    <button
      type="button"
      aria-label={OPERATOR_NAMES[operator]}
      aria-pressed={selected}
      className={`flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-2 text-2xl font-semibold transition-all duration-150 select-none focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 sm:h-16 sm:w-16 sm:text-3xl ${stateClasses}`}
      disabled={disabled}
      onClick={() => {
        if (selected) {
          deselect({ volume: 0.4 });
        } else {
          select({ volume: 0.4 });
        }

        onSelect(operator);
      }}
      onMouseEnter={
        disabled
          ? undefined
          : () => {
              focus({ volume: 0.2 });
            }
      }
    >
      <span aria-hidden="true">{OPERATOR_SYMBOLS[operator]}</span>
    </button>
  );
}
