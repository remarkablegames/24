import type { FaceCard, Tile } from 'src/types/game';
import { formatFraction } from 'src/utils/fraction';

interface NumberTileProps {
  tile: Tile;
  selected: boolean;
  hinted: boolean;
  disabled: boolean;
  onSelect: (tileId: number) => void;
}

const FACE_NAMES: Record<FaceCard, string> = {
  J: 'Jack',
  K: 'King',
  Q: 'Queen',
};

export function NumberTile({
  tile,
  selected,
  hinted,
  disabled,
  onSelect,
}: NumberTileProps) {
  const valueText = formatFraction(tile.value);
  const label =
    tile.face === null ? valueText : `${FACE_NAMES[tile.face]} (${valueText})`;
  const isLarge = tile.face !== null || valueText.length <= 2;
  const sizeClasses = isLarge ? 'text-4xl sm:text-6xl' : 'text-2xl sm:text-4xl';
  const toneClasses = tile.merged
    ? 'bg-gradient-to-b from-teal-50 to-emerald-50 text-teal-950 dark:from-teal-950/70 dark:to-emerald-950/50 dark:text-teal-50'
    : 'bg-gradient-to-b from-white to-slate-50 text-slate-900 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.45)] dark:from-slate-800 dark:to-slate-800/90 dark:text-white dark:shadow-none';
  const borderClasses = selected
    ? 'border-emerald-500 ring-4 ring-emerald-500/20 dark:border-emerald-400 dark:ring-emerald-400/25'
    : hinted
      ? 'border-amber-400 ring-4 ring-amber-400/25 dark:border-amber-400 dark:ring-amber-400/20'
      : tile.merged
        ? 'border-teal-200 dark:border-teal-700/60'
        : 'border-slate-200 dark:border-slate-700';
  const motionClasses =
    selected || hinted
      ? '-translate-y-1'
      : disabled
        ? ''
        : 'hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-lg dark:hover:border-emerald-400';
  const cornerContent = tile.face ?? (tile.merged ? '=' : valueText);
  const cornerTone = tile.merged
    ? 'text-teal-600/80 dark:text-teal-300/80'
    : 'text-slate-400 dark:text-slate-500';

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      className={`group relative flex h-24 w-16 shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 transition-all duration-200 focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none disabled:cursor-default sm:h-32 sm:w-24 ${toneClasses} ${borderClasses} ${motionClasses}`}
      disabled={disabled}
      onClick={() => {
        onSelect(tile.id);
      }}
    >
      <span
        aria-hidden="true"
        className={`absolute top-1.5 left-2 text-sm font-bold tracking-wide sm:top-2 sm:left-2.5 ${cornerTone}`}
      >
        {cornerContent}
      </span>
      <span
        aria-hidden="true"
        className={`font-bold tracking-tight tabular-nums ${sizeClasses}`}
      >
        {tile.face ?? valueText}
      </span>
      {tile.face !== null && (
        <span
          aria-hidden="true"
          className="mt-1.5 rounded-full bg-slate-900/5 px-2 py-0.5 text-sm font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300"
        >
          {valueText}
        </span>
      )}
    </button>
  );
}
