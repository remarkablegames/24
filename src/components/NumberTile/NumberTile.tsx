import type { Tile } from 'src/types/game';
import { formatFraction } from 'src/utils/fraction';
import { deselect, focus, select } from 'websfx';

interface NumberTileProps {
  tile: Tile;
  selected: boolean;
  hinted: boolean;
  disabled: boolean;
  onSelect: (tileId: number) => void;
}

export function NumberTile({
  tile,
  selected,
  hinted,
  disabled,
  onSelect,
}: NumberTileProps) {
  const valueText = formatFraction(tile.value);
  const isLarge = valueText.length <= 2;
  const sizeClasses = isLarge ? 'text-4xl sm:text-6xl' : 'text-2xl sm:text-4xl';
  const toneClasses =
    'bg-gradient-to-b from-white to-slate-50 text-slate-900 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.45)] dark:from-slate-800 dark:to-slate-800/90 dark:text-white dark:shadow-none';
  const borderClasses = selected
    ? 'border-emerald-500 ring-4 ring-emerald-500/20 dark:border-emerald-400 dark:ring-emerald-400/25'
    : hinted
      ? 'border-amber-400 ring-4 ring-amber-400/25 dark:border-amber-400 dark:ring-amber-400/20'
      : 'border-slate-200 dark:border-slate-700';
  const motionClasses =
    selected || hinted
      ? '-translate-y-1'
      : disabled
        ? ''
        : 'hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg dark:hover:border-emerald-400';

  return (
    <button
      type="button"
      aria-label={valueText}
      aria-pressed={selected}
      className={`group relative flex h-24 w-16 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 transition-all duration-200 select-none focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none disabled:cursor-default sm:h-32 sm:w-24 ${toneClasses} ${borderClasses} ${motionClasses}`}
      disabled={disabled}
      onClick={() => {
        if (selected) {
          deselect({ volume: 0.4 });
        } else {
          select({ volume: 0.4 });
        }

        onSelect(tile.id);
      }}
      onMouseEnter={
        disabled
          ? undefined
          : () => {
              focus({ volume: 0.2 });
            }
      }
    >
      <span
        aria-hidden="true"
        className={`font-bold tracking-tight tabular-nums ${sizeClasses}`}
      >
        {valueText}
      </span>
    </button>
  );
}
