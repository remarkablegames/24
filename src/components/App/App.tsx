import { useGame } from '../../hooks/useGame';
import { DIFFICULTIES, DIFFICULTY_ORDER } from '../../utils/puzzle';
import { GameBoard } from '../GameBoard';
import { HowToPlay } from '../HowToPlay';

export function App() {
  const {
    state,
    selectTile,
    selectOperator,
    showHint,
    undo,
    reset,
    newPuzzle,
    changeDifficulty,
  } = useGame();
  const config = DIFFICULTIES[state.difficulty];

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-stone-100 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 left-1/2 h-80 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-200/45 blur-3xl dark:bg-emerald-500/10" />
        <div className="absolute top-1/2 -right-32 h-72 w-72 rounded-full bg-amber-200/35 blur-3xl dark:bg-amber-400/5" />
        <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl dark:bg-sky-500/10" />
      </div>

      <main className="relative mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-10">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-lg font-black tracking-tight text-white shadow-lg shadow-emerald-600/25"
            >
              24
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                Twenty-Four
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Four numbers. One target.
              </p>
            </div>
          </div>

          <dl
            aria-label="Your stats"
            className="grid grid-cols-3 gap-2 sm:gap-3"
          >
            <div className="rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-center shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
              <dt className="text-sm font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                Solved
              </dt>
              <dd className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {state.stats.solved}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-center shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
              <dt className="text-sm font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                Streak
              </dt>
              <dd className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {state.stats.streak}
              </dd>
            </div>
            <div className="rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-center shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none">
              <dt className="text-sm font-bold tracking-wide text-slate-400 uppercase dark:text-slate-500">
                Best
              </dt>
              <dd className="text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                {state.stats.bestStreak}
              </dd>
            </div>
          </dl>
        </header>

        <section
          aria-label="Difficulty"
          className="rounded-3xl border border-white/80 bg-white/75 p-2 shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-none"
        >
          <div className="grid grid-cols-3 gap-1.5">
            {DIFFICULTY_ORDER.map((difficulty) => {
              const item = DIFFICULTIES[difficulty];
              const active = state.difficulty === difficulty;

              return (
                <button
                  key={difficulty}
                  aria-label={`${item.label} ${item.range}`}
                  aria-pressed={active}
                  className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-2xl px-3 py-2 text-center transition-all duration-150 focus-visible:ring-4 focus-visible:ring-sky-500/40 focus-visible:outline-none ${
                    active
                      ? 'bg-slate-900 text-white shadow-md dark:bg-emerald-400 dark:text-emerald-950'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                  type="button"
                  onClick={() => {
                    changeDifficulty(difficulty);
                  }}
                >
                  <span className="text-sm font-bold">{item.label}</span>
                  <span
                    className={`text-sm font-medium ${
                      active
                        ? 'text-white/65 dark:text-emerald-950/70'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {item.range}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-center text-sm text-slate-500 dark:text-slate-400">
            {config.label}: {config.tagline} · numbers {config.range}
          </p>
        </section>

        <GameBoard
          state={state}
          onHint={showHint}
          onNewPuzzle={newPuzzle}
          onReset={reset}
          onSelectOperator={selectOperator}
          onSelectTile={selectTile}
          onUndo={undo}
        />

        <HowToPlay />

        <footer className="pb-2 text-center text-sm text-slate-400 dark:text-slate-500">
          Every puzzle is checked to have a solution.
        </footer>
      </main>
    </div>
  );
}
