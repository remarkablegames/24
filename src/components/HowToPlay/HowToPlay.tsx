export function HowToPlay() {
  return (
    <details className="group rounded-2xl border border-slate-200/80 bg-white/70 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/60">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-base font-semibold text-slate-700 focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none dark:text-slate-200 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4" />
            <path d="M12 17h.01" />
          </svg>
          How to play
        </span>
        <svg
          aria-hidden="true"
          className="h-4 w-4 text-slate-400 transition-transform duration-200 group-open:rotate-180 dark:text-slate-500"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="px-4 pb-4">
        <ul className="list-disc space-y-2 pl-5 text-base text-slate-600 marker:text-emerald-500 dark:text-slate-300">
          <li>Use all four numbers exactly once.</li>
          <li>
            Pick a tile, choose an operator, then pick a second tile to combine
            them.
          </li>
          <li>
            Keep combining until one tile remains. Make 24 to win the round.
          </li>
          <li>
            Fractions are exact, so values like 8/3 are allowed, with numbers up
            to 13 in Hard mode.
          </li>
        </ul>
      </div>
    </details>
  );
}
